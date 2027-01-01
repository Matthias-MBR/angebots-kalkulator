"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquarePlus,
  Send,
  X,
} from "lucide-react";
import {
  buildFallbackMailtoUrl,
  FEEDBACK_FALLBACK_EMAIL,
  submitFeedback,
  type FeedbackCategory,
} from "@/lib/feedback";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ value: FeedbackCategory; label: string }> = [
  { value: "Bug", label: "Bug" },
  { value: "Feature-Wunsch", label: "Feature-Wunsch" },
  { value: "Frage", label: "Frage" },
];

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success" }
  | { status: "error"; reason: "timeout" | "network" | "http" };

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>("Bug");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
  });

  if (!open) return null;

  const resetAndClose = () => {
    setValidationError(null);
    if (submitState.status === "success") {
      setMessage("");
      setEmail("");
      setCategory("Bug");
      setSubmitState({ status: "idle" });
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      setValidationError(
        "Bitte beschreiben Sie Ihr Anliegen kurz (mindestens 5 Zeichen)."
      );
      return;
    }

    setValidationError(null);
    setSubmitState({ status: "submitting" });

    const result = await submitFeedback({
      category,
      message,
      email,
      pageUrl: typeof window !== "undefined" ? window.location.href : "",
    });

    if (result.ok) {
      setSubmitState({ status: "success" });
    } else {
      setSubmitState({ status: "error", reason: result.reason });
    }
  };

  const fallbackMailto = buildFallbackMailtoUrl({ category, message, email });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      onClick={resetAndClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="feedback-modal-title"
                className="text-base font-bold text-slate-900 sm:text-lg"
              >
                Feedback / Fehler melden
              </h2>
              <p className="text-xs text-slate-500">
                TARILOX Kalk Support · Direkt an das TARILOX-Team
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Feedback-Modal schließen"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submitState.status === "success" ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div className="text-xs leading-relaxed sm:text-sm">
                <p className="font-bold text-emerald-900">
                  Vielen Dank für Ihre Rückmeldung!
                </p>
                <p className="mt-1 text-emerald-800">
                  Ihre Nachricht ({category}) wurde erfolgreich an das
                  TARILOX-Team übermittelt.
                  {email.trim()
                    ? ` Bei Rückfragen melden wir uns unter ${email.trim()}.`
                    : ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer sm:text-sm"
            >
              Zurück zu TARILOX Kalk
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Category */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Kategorie
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 p-1">
                {CATEGORIES.map((item) => {
                  const active = category === item.value;
                  return (
                    <button
                      key={item.value}
                      id={`feedback-cat-${item.value.toLowerCase()}`}
                      type="button"
                      onClick={() => setCategory(item.value)}
                      className={`min-h-[38px] rounded-md px-2 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-white text-slate-900 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="feedback-message"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Nachricht <span className="text-red-600">*</span>
              </label>
              <textarea
                id="feedback-message"
                rows={4}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Beschreiben Sie kurz den Fehler, Ihren Wunsch oder Ihre Frage..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {validationError ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {validationError}
                </p>
              ) : null}
            </div>

            {/* Optional Email */}
            <div>
              <label
                htmlFor="feedback-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                E-Mail für Rückfragen (optional)
              </label>
              <input
                id="feedback-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@ihre-firma.de"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            {/* Timeout / Error Fallback */}
            {submitState.status === "error" ? (
              <div
                role="alert"
                className="space-y-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-amber-900">
                      {submitState.reason === "timeout"
                        ? "Zeitüberschreitung beim Senden"
                        : "Übermittlung aktuell nicht erreichbar"}
                    </p>
                    <p className="mt-0.5 text-amber-800">
                      Der Feedback-Dienst hat nicht rechtzeitig geantwortet. Sie
                      können es erneut versuchen oder Ihre Nachricht direkt per
                      E-Mail senden:
                    </p>
                  </div>
                </div>
                <a
                  href={fallbackMailto}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100/70"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Per E-Mail an {FEEDBACK_FALLBACK_EMAIL} senden</span>
                </a>
              </div>
            ) : null}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={resetAndClose}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer sm:text-sm"
              >
                Abbrechen
              </button>
              <button
                id="btn-feedback-submit"
                type="submit"
                disabled={submitState.status === "submitting"}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:opacity-60 cursor-pointer sm:text-sm"
              >
                {submitState.status === "submitting" ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Wird gesendet…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Feedback absenden</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
