"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Crown,
  ExternalLink,
  KeyRound,
  Loader2,
  X,
} from "lucide-react";
import type { StoredProLicense } from "@/lib/storage";
import type { StripePlan } from "@/lib/stripe";

interface UpgradeModalProps {
  open: boolean;
  proLicense: StoredProLicense | null;
  onClose: () => void;
  onProActivated: (license: StoredProLicense) => void;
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

function formatPlanLabel(plan: StripePlan): string {
  return plan === "lifetime"
    ? "TARILOX Kalk Einmal-Pass"
    : "TARILOX Kalk Pro (Monats-Abo)";
}

export function UpgradeModal({
  open,
  proLicense,
  onClose,
  onProActivated,
}: UpgradeModalProps) {
  const [loadingPlan, setLoadingPlan] = useState<StripePlan | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [restoreEmail, setRestoreEmail] = useState("");
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null);

  if (!open) return null;

  const isPro = Boolean(proLicense?.active);

  const handleStartCheckout = async (plan: StripePlan) => {
    setCheckoutError(null);
    setLoadingPlan(plan);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });

      const data = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.url) {
        setCheckoutError(
          data?.error ??
            "Der Stripe-Checkout konnte nicht gestartet werden. Bitte versuchen Sie es erneut."
        );
        setLoadingPlan(null);
        return;
      }

      window.location.assign(data.url);
    } catch {
      setCheckoutError(
        "Verbindung zu Stripe fehlgeschlagen. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut."
      );
      setLoadingPlan(null);
    }
  };

  const handleRestoreSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRestoreError(null);
    setRestoreSuccess(null);

    const trimmedEmail = restoreEmail.trim();
    if (!trimmedEmail) {
      setRestoreError("Bitte geben Sie die beim Kauf verwendete E-Mail-Adresse ein.");
      return;
    }

    setRestoreLoading(true);
    try {
      const response = await fetch("/api/stripe/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = (await response.json().catch(() => null)) as
        | {
            active: true;
            plan: StripePlan;
            email: string;
            verifiedAt: string;
          }
        | {
            active: false;
            reason?: string;
            error?: string;
          }
        | null;

      if (!response.ok) {
        setRestoreError(
          (data && "error" in data && data.error) ||
            "Wiederherstellung fehlgeschlagen. Bitte versuchen Sie es erneut."
        );
        return;
      }

      if (data && data.active) {
        const license: StoredProLicense = {
          active: true,
          plan: data.plan,
          email: data.email || trimmedEmail,
          verifiedAt: data.verifiedAt,
        };
        onProActivated(license);
        setRestoreSuccess(
          `${formatPlanLabel(license.plan)} erfolgreich wiederhergestellt und auf diesem Gerät aktiviert.`
        );
        setRestoreEmail("");
        return;
      }

      setRestoreError(
        "Für diese E-Mail-Adresse wurde kein aktives Abo und kein Einmal-Pass bei Stripe gefunden."
      );
    } catch {
      setRestoreError(
        "Verbindung zur Lizenzprüfung fehlgeschlagen. Bitte versuchen Sie es erneut."
      );
    } finally {
      setRestoreLoading(false);
    }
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

        {/* Active Pro Status Banner */}
        {isPro && proLicense ? (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">
                {formatPlanLabel(proLicense.plan)} ist auf diesem Gerät aktiv
              </p>
              <p className="mt-0.5 text-emerald-800/90">
                {proLicense.email
                  ? `Verifiziert für ${proLicense.email}. `
                  : ""}
                Alle Pro-Funktionen (Firmenlogo im PDF, unbegrenzte Vorlagen,
                CSV-Export, PDF ohne Hinweiszeile) sind freigeschaltet.
              </p>
            </div>
          </div>
        ) : null}

        {/* Pricing Cards */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Monthly */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Flexibel
              </p>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                TARILOX Kalk Pro
              </h3>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                12,00 €{" "}
                <span className="font-sans text-xs font-normal text-slate-500">
                  / Monat (inkl. MwSt.)
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Monatlich kündbar – ideal für saisonale Auftragsspitzen.
              </p>
            </div>
            <button
              id="btn-checkout-monthly"
              type="button"
              disabled={loadingPlan !== null}
              onClick={() => handleStartCheckout("monthly")}
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {loadingPlan === "monthly" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Weiterleitung zu Stripe…</span>
                </>
              ) : (
                <>
                  <span>Monats-Abo wählen</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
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
                TARILOX Kalk Einmal-Pass
              </h3>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                39,00 €{" "}
                <span className="font-sans text-xs font-normal text-slate-500">
                  einmalig (inkl. MwSt.)
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Einmal zahlen, dauerhaft ohne laufende Monatskosten nutzen.
              </p>
            </div>
            <button
              id="btn-checkout-onetime"
              type="button"
              disabled={loadingPlan !== null}
              onClick={() => handleStartCheckout("lifetime")}
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {loadingPlan === "lifetime" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Weiterleitung zu Stripe…</span>
                </>
              ) : (
                <>
                  <span>Einmal-Pass sichern</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {checkoutError ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{checkoutError}</span>
          </div>
        ) : null}

        {/* Tax & Merchant of Record Notice */}
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
          Alle Preise sind Endpreise inkl. gesetzlicher MwSt. – im Checkout
          kommen keine versteckten Steueraufschläge hinzu. Abrechnung,
          Rechnungsstellung und Ausweis der jeweiligen gesetzlichen Umsatzsteuer
          aus dem Endpreis erfolgen im Checkout direkt durch{" "}
          <strong className="font-semibold text-slate-700">
            Stripe (Stripe Payments Europe, Ltd. / Stripe Managed Payments als
            Merchant of Record)
          </strong>
          .
        </p>

        {/* Restore Purchase by Email */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h3 className="text-xs font-bold text-slate-900">
              Bereits gekauft? Pro per E-Mail wiederherstellen
            </h3>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            Nutzen Sie TARILOX Kalk Pro auf einem neuen Gerät oder Browser? Geben
            Sie Ihre beim Stripe-Kauf verwendete E-Mail-Adresse ein.
          </p>
          <form
            onSubmit={handleRestoreSubmit}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <label htmlFor="input-restore-email" className="sr-only">
              Kauf-E-Mail-Adresse
            </label>
            <input
              id="input-restore-email"
              type="email"
              value={restoreEmail}
              onChange={(e) => setRestoreEmail(e.target.value)}
              placeholder="ihre@email.de"
              autoComplete="email"
              disabled={restoreLoading}
              className="min-h-[38px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:opacity-60"
            />
            <button
              id="btn-restore-pro"
              type="submit"
              disabled={restoreLoading}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {restoreLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Prüfe bei Stripe…</span>
                </>
              ) : (
                <span>Pro wiederherstellen</span>
              )}
            </button>
          </form>

          {restoreError ? (
            <p
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{restoreError}</span>
            </p>
          ) : null}

          {restoreSuccess ? (
            <p
              role="status"
              className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{restoreSuccess}</span>
            </p>
          ) : null}
        </div>

        {/* Comparison Table */}
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3.5 py-2.5">Funktion</th>
                <th className="px-3.5 py-2.5 text-center">Free</th>
                <th className="px-3.5 py-2.5 text-center text-blue-800">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FEATURES.map((f) => (
                <tr key={f.name}>
                  <td className="px-3.5 py-2.5 font-medium text-slate-800">
                    {f.name}
                  </td>
                  <td className="px-3.5 py-2.5 text-center text-slate-500">
                    {f.free}
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-semibold text-emerald-700">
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

        {/* Footer */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-[11px] text-slate-500">
            Sichere Zahlungsabwicklung über Stripe (Stripe Payments Europe, Ltd.
            / Stripe Managed Payments als Merchant of Record). Keine Kreditkarte
            für die Free-Version nötig.
          </p>
        </div>
      </div>
    </div>
  );
}
