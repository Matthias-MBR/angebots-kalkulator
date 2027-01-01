import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import {
  createCheckoutSession,
  DEFAULT_APP_URL,
  isManagedPaymentsUnsupportedError,
  isValidStripePlan,
  normalizeEmail,
  restoreProByEmail,
  verifyCheckoutSession,
  type StripeClientLike,
  type StripeEnvConfig,
} from "./stripe";
import { mergeProLicense } from "./storage";
import { POST as checkoutPost } from "@/app/api/stripe/checkout/route";
import { POST as verifySessionPost } from "@/app/api/stripe/verify-session/route";
import { POST as restorePost } from "@/app/api/stripe/restore/route";

const TEST_ENV: StripeEnvConfig = {
  secretKey: "sk_test_mock_only",
  priceMonthly: "price_test_monthly_123",
  priceLifetime: "price_test_lifetime_456",
  appUrl: DEFAULT_APP_URL,
};

function createMockStripe(
  overrides: {
    createSession?: StripeClientLike["checkout"]["sessions"]["create"];
    retrieveSession?: StripeClientLike["checkout"]["sessions"]["retrieve"];
    listSessions?: StripeClientLike["checkout"]["sessions"]["list"];
    listCustomers?: StripeClientLike["customers"]["list"];
    listSubscriptions?: StripeClientLike["subscriptions"]["list"];
    retrieveSubscription?: StripeClientLike["subscriptions"]["retrieve"];
  } = {}
): StripeClientLike {
  return {
    checkout: {
      sessions: {
        create:
          overrides.createSession ??
          vi.fn(async () => ({
            id: "cs_test_123",
            url: "https://checkout.stripe.com/c/pay/cs_test_123",
          })),
        retrieve:
          overrides.retrieveSession ??
          vi.fn(async () => ({}) as Stripe.Checkout.Session),
        list:
          overrides.listSessions ??
          vi.fn(async () => ({ data: [] as Stripe.Checkout.Session[] })),
      },
    },
    customers: {
      list:
        overrides.listCustomers ??
        vi.fn(async () => ({ data: [] as Stripe.Customer[] })),
    },
    subscriptions: {
      list:
        overrides.listSubscriptions ??
        vi.fn(async () => ({ data: [] as Stripe.Subscription[] })),
      retrieve:
        overrides.retrieveSubscription ??
        vi.fn(async () => ({}) as Stripe.Subscription),
    },
  };
}

describe("Stripe checkout, verification, and restore", () => {
  it("validates plans and normalizes email addresses", () => {
    expect(isValidStripePlan("monthly")).toBe(true);
    expect(isValidStripePlan("lifetime")).toBe(true);
    expect(isValidStripePlan("annual")).toBe(false);
    expect(isValidStripePlan(null)).toBe(false);

    expect(normalizeEmail("  Kunde@Werkstatt.DE ")).toBe("kunde@werkstatt.de");
    expect(normalizeEmail("ungueltig")).toBeNull();
    expect(normalizeEmail("")).toBeNull();
  });

  it("creates a Managed Payments subscription Checkout Session for monthly plan", async () => {
    const createMock = vi.fn(async () => ({
      id: "cs_test_monthly_1",
      url: "https://checkout.stripe.com/c/pay/cs_test_monthly_1",
    }));
    const stripe = createMockStripe({ createSession: createMock });

    const result = await createCheckoutSession("monthly", {
      stripe,
      env: TEST_ENV,
    });

    expect(result).toEqual({
      url: "https://checkout.stripe.com/c/pay/cs_test_monthly_1",
      sessionId: "cs_test_monthly_1",
      managedPayments: true,
    });
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledWith({
      mode: "subscription",
      line_items: [{ price: "price_test_monthly_123", quantity: 1 }],
      locale: "de",
      allow_promotion_codes: true,
      managed_payments: { enabled: true },
      success_url:
        "https://angebots-kalkulator.vercel.app/?checkout=success&session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "https://angebots-kalkulator.vercel.app/?checkout=cancel",
      metadata: { plan: "monthly", app: "tarilox-kalk" },
      subscription_data: {
        metadata: { plan: "monthly", app: "tarilox-kalk" },
      },
    });
  });

  it("creates a one-time payment Checkout Session for lifetime plan and falls back when Managed Payments is unavailable", async () => {
    let callCount = 0;
    const createMock = vi.fn(async () => {
      callCount += 1;
      if (callCount === 1) {
        const err = new Error(
          "Managed Payments is not enabled on this account."
        ) as Error & { param?: string };
        err.param = "managed_payments";
        throw err;
      }
      return {
        id: "cs_test_lifetime_fallback",
        url: "https://checkout.stripe.com/c/pay/cs_test_lifetime_fallback",
      };
    });
    const stripe = createMockStripe({ createSession: createMock });

    const result = await createCheckoutSession("lifetime", {
      stripe,
      env: TEST_ENV,
    });

    expect(result).toEqual({
      url: "https://checkout.stripe.com/c/pay/cs_test_lifetime_fallback",
      sessionId: "cs_test_lifetime_fallback",
      managedPayments: false,
    });
    expect(createMock).toHaveBeenCalledTimes(2);
    expect(createMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        mode: "payment",
        line_items: [{ price: "price_test_lifetime_456", quantity: 1 }],
        locale: "de",
        allow_promotion_codes: true,
      })
    );
    const secondCallArgs = (
      createMock.mock.calls[1] as unknown as [Record<string, unknown>]
    )[0];
    expect(secondCallArgs).not.toHaveProperty("managed_payments");
  });

  it("detects Managed Payments errors accurately and throws when price env is missing", async () => {
    expect(
      isManagedPaymentsUnsupportedError({ param: "managed_payments[enabled]" })
    ).toBe(true);
    expect(
      isManagedPaymentsUnsupportedError({
        message: "Managed Payments is not active",
      })
    ).toBe(true);
    expect(
      isManagedPaymentsUnsupportedError({
        message: "No such price: price_invalid",
      })
    ).toBe(false);

    await expect(
      createCheckoutSession("monthly", {
        stripe: createMockStripe(),
        env: { secretKey: "sk_test_mock_only" },
      })
    ).rejects.toThrow(/STRIPE_PRICE_MONTHLY/);
  });

  it("verifies a paid lifetime Checkout Session and an active subscription Checkout Session", async () => {
    const fixedDate = new Date("2027-01-01T23:45:00.000Z");

    const lifetimeStripe = createMockStripe({
      retrieveSession: vi.fn(
        async () =>
          ({
            id: "cs_test_paid_life",
            mode: "payment",
            status: "complete",
            payment_status: "paid",
            metadata: { plan: "lifetime", app: "tarilox-kalk" },
            customer_details: { email: "handwerk@beispiel.de" },
          }) as unknown as Stripe.Checkout.Session
      ),
    });

    const lifetimeResult = await verifyCheckoutSession("cs_test_paid_life", {
      stripe: lifetimeStripe,
      env: TEST_ENV,
      now: () => fixedDate,
    });
    expect(lifetimeResult).toEqual({
      active: true,
      plan: "lifetime",
      email: "handwerk@beispiel.de",
      verifiedAt: "2027-01-01T23:45:00.000Z",
    });

    const subStripe = createMockStripe({
      retrieveSession: vi.fn(
        async () =>
          ({
            id: "cs_test_sub_active",
            mode: "subscription",
            status: "complete",
            payment_status: "paid",
            metadata: { plan: "monthly", app: "tarilox-kalk" },
            customer_details: { email: "abo@beispiel.de" },
            subscription: { id: "sub_123", status: "active" },
          }) as unknown as Stripe.Checkout.Session
      ),
    });

    const subResult = await verifyCheckoutSession("cs_test_sub_active", {
      stripe: subStripe,
      env: TEST_ENV,
      now: () => fixedDate,
    });
    expect(subResult).toEqual({
      active: true,
      plan: "monthly",
      email: "abo@beispiel.de",
      verifiedAt: "2027-01-01T23:45:00.000Z",
    });

    const canceledSubStripe = createMockStripe({
      retrieveSession: vi.fn(
        async () =>
          ({
            id: "cs_test_sub_canceled",
            mode: "subscription",
            status: "complete",
            payment_status: "paid",
            metadata: { plan: "monthly", app: "tarilox-kalk" },
            customer_details: { email: "old@beispiel.de" },
            subscription: { id: "sub_old", status: "canceled" },
          }) as unknown as Stripe.Checkout.Session
      ),
    });

    const canceledResult = await verifyCheckoutSession("cs_test_sub_canceled", {
      stripe: canceledSubStripe,
      env: TEST_ENV,
      now: () => fixedDate,
    });
    expect(canceledResult).toEqual({
      active: false,
      reason: "inactive_subscription",
    });

    const invalidIdResult = await verifyCheckoutSession("not_a_session", {
      stripe: lifetimeStripe,
      env: TEST_ENV,
    });
    expect(invalidIdResult).toEqual({
      active: false,
      reason: "invalid_session_id",
    });
  });

  it("restores lifetime pass or active subscription by email directly via Stripe", async () => {
    const fixedDate = new Date("2027-01-02T10:00:00.000Z");

    // Case 1: Guest/direct one-time pass found via checkout.sessions.list(customer_details.email)
    const lifetimeRestoreStripe = createMockStripe({
      listSessions: vi.fn(async () => ({
        data: [
          {
            id: "cs_test_life_99",
            mode: "payment",
            status: "complete",
            payment_status: "paid",
            metadata: { plan: "lifetime", app: "tarilox-kalk" },
            customer_details: { email: "meister@werkstatt.de" },
          } as unknown as Stripe.Checkout.Session,
        ],
      })),
    });

    const lifeRestore = await restoreProByEmail("Meister@Werkstatt.de", {
      stripe: lifetimeRestoreStripe,
      env: TEST_ENV,
      now: () => fixedDate,
    });
    expect(lifeRestore).toEqual({
      active: true,
      plan: "lifetime",
      email: "meister@werkstatt.de",
      verifiedAt: "2027-01-02T10:00:00.000Z",
    });

    // Case 2: Active subscription found via customers.list + subscriptions.list
    const subRestoreStripe = createMockStripe({
      listCustomers: vi.fn(async () => ({
        data: [
          {
            id: "cus_test_1",
            email: "abo@werkstatt.de",
          } as Stripe.Customer,
        ],
      })),
      listSubscriptions: vi.fn(async () => ({
        data: [
          {
            id: "sub_active_1",
            status: "active",
            metadata: { plan: "monthly", app: "tarilox-kalk" },
            items: { data: [] },
          } as unknown as Stripe.Subscription,
        ],
      })),
    });

    const subRestore = await restoreProByEmail("abo@werkstatt.de", {
      stripe: subRestoreStripe,
      env: TEST_ENV,
      now: () => fixedDate,
    });
    expect(subRestore).toEqual({
      active: true,
      plan: "monthly",
      email: "abo@werkstatt.de",
      verifiedAt: "2027-01-02T10:00:00.000Z",
    });

    // Case 3: No purchase found
    const emptyRestore = await restoreProByEmail("niemand@werkstatt.de", {
      stripe: createMockStripe(),
      env: TEST_ENV,
      now: () => fixedDate,
    });
    expect(emptyRestore).toEqual({ active: false, reason: "not_found" });

    // Case 4: Invalid email
    const badEmail = await restoreProByEmail("keine-email", {
      stripe: createMockStripe(),
      env: TEST_ENV,
    });
    expect(badEmail).toEqual({ active: false, reason: "invalid_email" });
  });

  it("validates stored ProLicense objects in localStorage safely", () => {
    const valid = {
      active: true,
      plan: "lifetime",
      email: "kunde@werkstatt.de",
      verifiedAt: "2027-01-01T23:45:00.000Z",
    };
    expect(mergeProLicense(valid, null)).toEqual(valid);
    expect(mergeProLicense({ active: false, plan: "monthly" }, null)).toBeNull();
    expect(mergeProLicense(true, null)).toBeNull();
    expect(mergeProLicense({ active: true, plan: "invalid" }, null)).toBeNull();
  });

  it("validates bad inputs cleanly in Next.js Stripe API route handlers", async () => {
    const badCheckoutRes = await checkoutPost(
      new Request("http://localhost/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "invalid" }),
      })
    );
    expect(badCheckoutRes.status).toBe(400);

    const badVerifyRes = await verifySessionPost(
      new Request("http://localhost/api/stripe/verify-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
    );
    expect(badVerifyRes.status).toBe(400);

    const badRestoreRes = await restorePost(
      new Request("http://localhost/api/stripe/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "not-an-email" }),
      })
    );
    expect(badRestoreRes.status).toBe(400);
  });
});
