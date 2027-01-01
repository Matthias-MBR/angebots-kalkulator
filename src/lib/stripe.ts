import Stripe from "stripe";

export type StripePlan = "monthly" | "lifetime";

export interface ProLicense {
  active: true;
  plan: StripePlan;
  email: string;
  verifiedAt: string;
}

export interface CheckoutSessionResult {
  url: string;
  sessionId: string;
  managedPayments: boolean;
}

export type VerifySessionResult =
  | ProLicense
  | {
      active: false;
      reason: "invalid_session_id" | "not_paid" | "inactive_subscription";
    };

export type RestoreProResult =
  | ProLicense
  | {
      active: false;
      reason: "invalid_email" | "not_found";
    };

export interface StripeEnvConfig {
  secretKey?: string;
  priceMonthly?: string;
  priceLifetime?: string;
  appUrl?: string;
}

export interface StripeClientLike {
  checkout: {
    sessions: {
      create: (
        params: Stripe.Checkout.SessionCreateParams
      ) => Promise<Pick<Stripe.Checkout.Session, "id" | "url">>;
      retrieve: (
        id: string,
        params?: Stripe.Checkout.SessionRetrieveParams
      ) => Promise<Stripe.Checkout.Session>;
      list: (
        params?: Stripe.Checkout.SessionListParams
      ) => Promise<{ data: Stripe.Checkout.Session[] }>;
    };
  };
  customers: {
    list: (
      params?: Stripe.CustomerListParams
    ) => Promise<{ data: Stripe.Customer[] }>;
  };
  subscriptions: {
    list: (
      params?: Stripe.SubscriptionListParams
    ) => Promise<{ data: Stripe.Subscription[] }>;
    retrieve: (id: string) => Promise<Stripe.Subscription>;
  };
}

export const DEFAULT_APP_URL = "https://angebots-kalkulator.vercel.app";
export const TARILOX_APP_METADATA = "tarilox-kalk";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidStripePlan(value: unknown): value is StripePlan {
  return value === "monthly" || value === "lifetime";
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed || trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function readStripeEnvConfig(
  env: NodeJS.ProcessEnv = process.env
): StripeEnvConfig {
  return {
    secretKey: env.STRIPE_SECRET_KEY?.trim() || undefined,
    priceMonthly: env.STRIPE_PRICE_MONTHLY?.trim() || undefined,
    priceLifetime: env.STRIPE_PRICE_LIFETIME?.trim() || undefined,
    appUrl: env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_APP_URL,
  };
}

let cachedStripeClient: Stripe | null = null;
let cachedSecretKey: string | null = null;

export function getStripeClient(secretKey?: string): Stripe {
  const key = secretKey ?? process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error(
      "STRIPE_SECRET_KEY ist nicht konfiguriert. Bitte Umgebungsvariable setzen."
    );
  }
  if (!cachedStripeClient || cachedSecretKey !== key) {
    cachedStripeClient = new Stripe(key);
    cachedSecretKey = key;
  }
  return cachedStripeClient;
}

export function isManagedPaymentsUnsupportedError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    type?: string;
    code?: string;
    param?: string;
    message?: string;
  };
  const param = (err.param ?? "").toLowerCase();
  const message = (err.message ?? "").toLowerCase();
  if (param.includes("managed_payments")) return true;
  if (message.includes("managed_payments") || message.includes("managed payments")) {
    return true;
  }
  return false;
}

function getBaseAppUrl(config: StripeEnvConfig): string {
  const raw = config.appUrl || DEFAULT_APP_URL;
  return raw.replace(/\/+$/, "");
}

export async function createCheckoutSession(
  plan: StripePlan,
  options?: {
    stripe?: StripeClientLike;
    env?: StripeEnvConfig;
  }
): Promise<CheckoutSessionResult> {
  const config = options?.env ?? readStripeEnvConfig();
  const priceId =
    plan === "monthly" ? config.priceMonthly : config.priceLifetime;

  if (!priceId) {
    const missingEnv =
      plan === "monthly" ? "STRIPE_PRICE_MONTHLY" : "STRIPE_PRICE_LIFETIME";
    throw new Error(
      `Preis-Konfiguration fehlt (${missingEnv}). Bitte Umgebungsvariablen prüfen.`
    );
  }

  const stripe = options?.stripe ?? getStripeClient(config.secretKey);
  const baseUrl = getBaseAppUrl(config);

  const baseParams: Stripe.Checkout.SessionCreateParams = {
    mode: plan === "monthly" ? "subscription" : "payment",
    line_items: [{ price: priceId, quantity: 1 }],
    locale: "de",
    allow_promotion_codes: true,
    success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/?checkout=cancel`,
    metadata: {
      plan,
      app: TARILOX_APP_METADATA,
    },
    ...(plan === "monthly"
      ? {
          subscription_data: {
            metadata: {
              plan: "monthly",
              app: TARILOX_APP_METADATA,
            },
          },
        }
      : {}),
  };

  let managedPayments = true;
  let session: Pick<Stripe.Checkout.Session, "id" | "url">;

  try {
    session = await stripe.checkout.sessions.create({
      ...baseParams,
      managed_payments: { enabled: true },
    });
  } catch (error) {
    if (!isManagedPaymentsUnsupportedError(error)) {
      throw error;
    }
    managedPayments = false;
    session = await stripe.checkout.sessions.create(baseParams);
  }

  if (!session.url) {
    throw new Error("Stripe Checkout Session hat keine Weiterleitungs-URL geliefert.");
  }

  return {
    url: session.url,
    sessionId: session.id,
    managedPayments,
  };
}

function resolvePlanFromSession(
  session: Stripe.Checkout.Session,
  config: StripeEnvConfig
): StripePlan {
  const metaPlan = session.metadata?.plan;
  if (metaPlan === "monthly" || metaPlan === "lifetime") {
    return metaPlan;
  }

  const firstPriceId = session.line_items?.data?.[0]?.price?.id;
  if (firstPriceId && config.priceMonthly && firstPriceId === config.priceMonthly) {
    return "monthly";
  }
  if (firstPriceId && config.priceLifetime && firstPriceId === config.priceLifetime) {
    return "lifetime";
  }

  return session.mode === "subscription" ? "monthly" : "lifetime";
}

function isPaidStatus(paymentStatus: string | null | undefined): boolean {
  return paymentStatus === "paid" || paymentStatus === "no_payment_required";
}

function isActiveSubscriptionStatus(status: string | null | undefined): boolean {
  return status === "active" || status === "trialing";
}

function isTariloxSubscription(
  sub: Stripe.Subscription,
  config: StripeEnvConfig
): boolean {
  if (sub.metadata?.app === TARILOX_APP_METADATA) return true;
  if (sub.metadata?.plan === "monthly") return true;
  if (
    config.priceMonthly &&
    sub.items?.data?.some((item) => item.price?.id === config.priceMonthly)
  ) {
    return true;
  }
  return false;
}

function isTariloxLifetimeSession(
  session: Stripe.Checkout.Session,
  config: StripeEnvConfig
): boolean {
  if (session.mode !== "payment") return false;
  if (session.status !== "complete" || !isPaidStatus(session.payment_status)) {
    return false;
  }
  if (
    session.metadata?.app === TARILOX_APP_METADATA &&
    session.metadata?.plan === "lifetime"
  ) {
    return true;
  }
  if (session.metadata?.plan === "lifetime") return true;
  if (
    config.priceLifetime &&
    session.line_items?.data?.some((item) => item.price?.id === config.priceLifetime)
  ) {
    return true;
  }
  return false;
}

export async function verifyCheckoutSession(
  sessionId: string,
  options?: {
    stripe?: StripeClientLike;
    env?: StripeEnvConfig;
    now?: () => Date;
  }
): Promise<VerifySessionResult> {
  const trimmedId = typeof sessionId === "string" ? sessionId.trim() : "";
  if (!trimmedId || !trimmedId.startsWith("cs_")) {
    return { active: false, reason: "invalid_session_id" };
  }

  const config = options?.env ?? readStripeEnvConfig();
  const stripe = options?.stripe ?? getStripeClient(config.secretKey);
  const now = options?.now ?? (() => new Date());

  const session = await stripe.checkout.sessions.retrieve(trimmedId, {
    expand: ["subscription", "line_items.data.price"],
  });

  const plan = resolvePlanFromSession(session, config);
  const email =
    session.customer_details?.email?.trim() ||
    session.customer_email?.trim() ||
    "";

  if (session.mode === "subscription") {
    const sub = session.subscription;
    if (sub && typeof sub === "object" && "status" in sub) {
      if (!isActiveSubscriptionStatus(sub.status)) {
        return { active: false, reason: "inactive_subscription" };
      }
      return {
        active: true,
        plan: "monthly",
        email,
        verifiedAt: now().toISOString(),
      };
    }

    if (session.status === "complete" && isPaidStatus(session.payment_status)) {
      return {
        active: true,
        plan: "monthly",
        email,
        verifiedAt: now().toISOString(),
      };
    }

    return { active: false, reason: "not_paid" };
  }

  if (session.status === "complete" && isPaidStatus(session.payment_status)) {
    return {
      active: true,
      plan,
      email,
      verifiedAt: now().toISOString(),
    };
  }

  return { active: false, reason: "not_paid" };
}

export async function restoreProByEmail(
  rawEmail: string,
  options?: {
    stripe?: StripeClientLike;
    env?: StripeEnvConfig;
    now?: () => Date;
  }
): Promise<RestoreProResult> {
  const email = normalizeEmail(rawEmail);
  if (!email) {
    return { active: false, reason: "invalid_email" };
  }

  const config = options?.env ?? readStripeEnvConfig();
  const stripe = options?.stripe ?? getStripeClient(config.secretKey);
  const now = options?.now ?? (() => new Date());

  const verifiedAt = now().toISOString();
  let activeMonthlyLicense: ProLicense | null = null;

  // 1. Check Checkout Sessions directly by customer_details.email
  //    (covers both guest one-time payments and Managed Payments sessions).
  const directSessions = await stripe.checkout.sessions.list({
    customer_details: { email },
    limit: 20,
  });

  for (const session of directSessions.data) {
    if (isTariloxLifetimeSession(session, config)) {
      return {
        active: true,
        plan: "lifetime",
        email: session.customer_details?.email?.trim() || email,
        verifiedAt,
      };
    }

    if (
      !activeMonthlyLicense &&
      session.mode === "subscription" &&
      session.subscription
    ) {
      const subId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription.id;
      if (subId) {
        try {
          const sub = await stripe.subscriptions.retrieve(subId);
          if (
            isActiveSubscriptionStatus(sub.status) &&
            isTariloxSubscription(sub, config)
          ) {
            activeMonthlyLicense = {
              active: true,
              plan: "monthly",
              email: session.customer_details?.email?.trim() || email,
              verifiedAt,
            };
          }
        } catch {
          // Ignore individual lookup errors and continue checking customers
        }
      }
    }
  }

  // 2. Check Stripe Customers matching this email for lifetime sessions or active subscriptions.
  const customers = await stripe.customers.list({
    email,
    limit: 10,
  });

  for (const customer of customers.data) {
    const customerEmail = customer.email?.trim() || email;

    const customerSessions = await stripe.checkout.sessions.list({
      customer: customer.id,
      limit: 20,
    });
    for (const session of customerSessions.data) {
      if (isTariloxLifetimeSession(session, config)) {
        return {
          active: true,
          plan: "lifetime",
          email: customerEmail,
          verifiedAt,
        };
      }
    }

    if (!activeMonthlyLicense) {
      const subscriptions = await stripe.subscriptions.list({
        customer: customer.id,
        status: "all",
        limit: 20,
      });
      for (const sub of subscriptions.data) {
        if (
          isActiveSubscriptionStatus(sub.status) &&
          isTariloxSubscription(sub, config)
        ) {
          activeMonthlyLicense = {
            active: true,
            plan: "monthly",
            email: customerEmail,
            verifiedAt,
          };
          break;
        }
      }
    }
  }

  if (activeMonthlyLicense) {
    return activeMonthlyLicense;
  }

  return { active: false, reason: "not_found" };
}
