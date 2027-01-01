import { NextResponse } from "next/server";
import { normalizeEmail, restoreProByEmail } from "@/lib/stripe";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { active: false, error: "Ungültiger JSON-Request-Body." },
      { status: 400 }
    );
  }

  const rawEmail =
    body && typeof body === "object"
      ? (body as { email?: unknown }).email
      : undefined;

  if (!normalizeEmail(rawEmail)) {
    return NextResponse.json(
      {
        active: false,
        reason: "invalid_email",
        error: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await restoreProByEmail(rawEmail as string);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        active: false,
        error:
          "Wiederherstellung aktuell nicht möglich. Bitte versuchen Sie es in Kürze erneut.",
      },
      { status: 502 }
    );
  }
}
