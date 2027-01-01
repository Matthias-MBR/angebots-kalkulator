export const FEEDBACK_WEBHOOK_URL =
  "https://relsseorb.app.n8n.cloud/webhook/werkkalk-feedback";

export const FEEDBACK_FALLBACK_EMAIL = "tarilox@relsseorb.de";

export const FEEDBACK_TIMEOUT_MS = 8000;

export type FeedbackCategory = "Bug" | "Feature-Wunsch" | "Frage";

export interface FeedbackFormInput {
  category: FeedbackCategory;
  message: string;
  email?: string;
  pageUrl?: string;
}

export interface FeedbackWebhookPayload {
  product: "TARILOX Kalk";
  category: FeedbackCategory;
  message: string;
  email: string | null;
  pageUrl: string;
  submittedAt: string;
}

export type FeedbackSubmitResult =
  | { ok: true }
  | { ok: false; reason: "timeout" | "network" | "http"; status?: number };

export function buildFeedbackPayload(
  input: FeedbackFormInput,
  nowIso = new Date().toISOString()
): FeedbackWebhookPayload {
  const cleanedEmail = input.email?.trim() ?? "";
  return {
    product: "TARILOX Kalk",
    category: input.category,
    message: input.message.trim(),
    email: cleanedEmail.length > 0 ? cleanedEmail : null,
    pageUrl: input.pageUrl ?? "",
    submittedAt: nowIso,
  };
}

export function buildFallbackMailtoUrl(input: FeedbackFormInput): string {
  const subject = `[TARILOX Kalk] ${input.category}`;
  const bodyLines = [
    `Kategorie: ${input.category}`,
    input.email?.trim() ? `Absender-E-Mail: ${input.email.trim()}` : "",
    "",
    input.message.trim(),
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && arr[idx - 1] !== ""));

  return `mailto:${FEEDBACK_FALLBACK_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
}

export async function submitFeedback(
  input: FeedbackFormInput,
  options?: {
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
    webhookUrl?: string;
  }
): Promise<FeedbackSubmitResult> {
  const timeoutMs = options?.timeoutMs ?? FEEDBACK_TIMEOUT_MS;
  const fetchImpl = options?.fetchImpl ?? fetch;
  const webhookUrl = options?.webhookUrl ?? FEEDBACK_WEBHOOK_URL;

  const payload = buildFeedbackPayload(input);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, reason: "http", status: response.status };
    }
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return { ok: false, reason: "timeout" };
    }
    return { ok: false, reason: "network" };
  } finally {
    clearTimeout(timer);
  }
}
