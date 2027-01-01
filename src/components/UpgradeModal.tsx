"use client";

import { useState } from "react";
import { Check, Crown, ExternalLink, X } from "lucide-react";

interface UpgradeModalProps {
  open: boolean;
  isPro: boolean;
  onClose: () => void;
  onToggleProPreview: (enabled: boolean) => void;
}

const FEATURES = [
  {
    name: "Vollständige Stückkosten- & Margenkalkulation",
    free: "Inklusive",
    pro: "Inklusive",
  },
  {
    name: "Staffelpreise (1 / 5 / 10 / 25 Stk.) & § 19 UStG",
    free: "Inklusive",
    pro: "Inklusive",
  },
  {
    name: "Gespeicherte Kalkulations-Vorlagen",
    free: "Bis zu 3",
    pro: "Unbegrenzt",
  },
  {
    name: "DIN-A4 PDF-Angebots-Export",
    free: "Mit dezenter Fußzeile",
    pro: "Ohne Hinweiszeile",
  },
  {
    name: "Eigenes Firmenlogo im PDF-Briefkopf",
    free: "—",
    pro: "Inklusive",
  },
  {
    name: "CSV-Export der Kalkulation (Excel-kompatibel)",
    free: "—",
    pro: "Inklusive",
  },
] as const;

export function UpgradeModal({
  open,
  isPro,
  onClose,
  onToggleProPreview,
}: UpgradeModalProps) {
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  if (!open) return null;

  const handlePlaceholderCheckout = (planLabel: string) => {
    setCheckoutNotice(
      `Checkout für „${planLabel}“ über Lemon Squeezy (Merchant of Record) wird in Kürze freigeschaltet. Sie können alle Pro-Funktionen unten bereits lokal als Vorschau testen.`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="upgrade-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                TARILOX Kalk Pro – Professionelle Angebote ohne Limits
              </h2>
              <p className="text-xs text-slate-500">
                Teil der TARILOX-Suite · Für Werkstätten, Handwerk und
                Einzelfertiger
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Modal schließen"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Monthly */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Flexibel
              </p>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                TARILOX Kalk Pro – 12 €/Monat
              </h3>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                12 €{" "}
                <span className="font-sans text-xs font-normal text-slate-500">
                  / Monat (gem. § 19 UStG)
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Monatlich kündbar – ideal für saisonale Auftragsspitzen.
              </p>
            </div>
            <button
              id="btn-checkout-monthly"
              type="button"
              onClick={() =>
                handlePlaceholderCheckout("TARILOX Kalk Pro – 12 €/Monat")
              }
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <span>Monats-Abo wählen</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* One-Time Pass */}
          <div className="relative flex flex-col justify-between rounded-xl border-2 border-blue-600 bg-blue-50/40 p-4">
            <span className="absolute -top-2.5 right-3 rounded-full bg-blue-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Beliebt · Kein Abo
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Einmalzahlung
              </p>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                TARILOX Kalk Einmal-Pass – 39 €
              </h3>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                39 €{" "}
                <span className="font-sans text-xs font-normal text-slate-500">
                  einmalig (gem. § 19 UStG)
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Einmal zahlen, dauerhaft ohne laufende Monatskosten nutzen.
              </p>
            </div>
            <button
              id="btn-checkout-onetime"
              type="button"
              onClick={() =>
                handlePlaceholderCheckout("TARILOX Kalk Einmal-Pass – 39 €")
              }
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 cursor-pointer"
            >
              <span>Einmal-Pass sichern</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {checkoutNotice ? (
          <div
            role="status"
            className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900"
          >
            {checkoutNotice}
          </div>
        ) : null}

        {/* Comparison Table */}
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3.5 py-2.5">Funktion</th>
                <th className="px-3 py-2.5 text-center">Free</th>
                <th className="px-3 py-2.5 text-center text-blue-800">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FEATURES.map((f) => (
                <tr key={f.name}>
                  <td className="px-3.5 py-2.5 font-medium text-slate-800">
                    {f.name}
                  </td>
                  <td className="px-3 py-2.5 text-center text-slate-500">
                    {f.free}
                  </td>
                  <td className="px-3 py-2.5 text-center font-semibold text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {f.pro}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer with Lemon Squeezy Note + Local Preview Switch */}
        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
          <p className="text-[11px] text-slate-500">
            Sichere Zahlungsabwicklung über Lemon Squeezy (Merchant of Record)
            vorbereitet. Keine Kreditkarte für die Free-Version nötig.
          </p>

          <button
            id="btn-toggle-pro-preview"
            type="button"
            onClick={() => onToggleProPreview(!isPro)}
            className={`inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isPro
                ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                : "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            {isPro
              ? "Zurück zur Free-Ansicht"
              : "Pro-Vorschau lokal testen"}
          </button>
        </div>
      </div>
    </div>
  );
}
