"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquarePlus } from "lucide-react";
import { FeedbackModal } from "./FeedbackModal";

export function SiteFooter() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <>
      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              TARILOX Kalk · Angebots- &amp; Stückkosten-Kalkulator
            </p>
            <p className="text-xs font-medium text-slate-600">
              TARILOX · Klare Zahlen. Schnelle Entscheidungen.
            </p>
            <p className="text-xs text-slate-500">
              Alle Berechnungen, Firmendaten und PDF-Angebote werden
              ausschließlich lokal in Ihrem Browser verarbeitet (0 €
              Infrastrukturkosten, keine Server-Speicherung).
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <button
              id="footer-feedback-btn"
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800 cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Feedback / Fehler melden</span>
            </button>

            <nav
              aria-label="Rechtliche Hinweise"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600"
            >
              <Link href="/" className="transition-colors hover:text-slate-900">
                Kalkulator
              </Link>
              <Link
                href="/impressum"
                className="transition-colors hover:text-slate-900"
              >
                Impressum
              </Link>
              <Link
                href="/datenschutz"
                className="transition-colors hover:text-slate-900"
              >
                Datenschutz
              </Link>
              <Link
                href="/agb"
                className="transition-colors hover:text-slate-900"
              >
                AGB
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </>
  );
}
