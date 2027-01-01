import { NextResponse } from "next/server";
import { createCheckoutSession, isValidStripePlan } from "@/lib/stripe";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ungültiger JSON-Request-Body." },
      { status: 400 }
    );
  }

  const plan =
    body && typeof body === "object"
      ? (body as { plan?: unknown }).plan
      : undefined;

  if (!isValidStripePlan(plan)) {
    return NextResponse.json(
      { error: 'Ungültiger Tarif. Erlaubt sind "monthly" oder "lifetime".' },
      { status: 400 }
    );
  }

  try {
    const session = await createCheckoutSession(plan);
    return NextResponse.json(session, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Stripe Checkout konnte nicht gestartet werden.";
    return NextResponse.json(
      {
        error:
          "Checkout konnte aktuell nicht gestartet werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns.",
        detail: process.env.NODE_ENV === "development" ? message : undefined,
      },
      { status: 500 }
    );
  }
}
