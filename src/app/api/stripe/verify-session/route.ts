import { NextResponse } from "next/server";
import { verifyCheckoutSession } from "@/lib/stripe";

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

  const sessionId =
    body && typeof body === "object"
      ? ((body as { sessionId?: unknown; session_id?: unknown }).sessionId ??
        (body as { session_id?: unknown }).session_id)
      : undefined;

  if (typeof sessionId !== "string" || !sessionId.trim()) {
    return NextResponse.json(
      { active: false, error: "session_id fehlt." },
      { status: 400 }
    );
  }

  try {
    const result = await verifyCheckoutSession(sessionId);
    if (!result.active) {
      return NextResponse.json(result, {
        status: result.reason === "invalid_session_id" ? 400 : 200,
      });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        active: false,
        error:
          "Zahlung konnte bei Stripe nicht verifiziert werden. Bitte prüfen Sie die Session oder nutzen Sie die Wiederherstellung per E-Mail.",
      },
      { status: 502 }
    );
  }
}
