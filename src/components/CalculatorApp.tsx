"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  FileDown,
  FileText,
  FolderKanban,
  RotateCcw,
  X,
} from "lucide-react";
import { calculateTieredPrices, calculateUnitCosts } from "@/lib/calculation";
import { downloadCalculationCsv } from "@/lib/csvExport";
import { formatCurrency, formatPercent } from "@/lib/format";
import { downloadOfferPdf } from "@/lib/pdfExport";
import {
  createDefaultOfferMetadata,
  createEmptyCalculation,
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_CUSTOMER_DETAILS,
  EXAMPLE_TEMPLATE_3D_PRINT,
  EXAMPLE_TEMPLATE_CRAFT,
  STATIC_DEFAULT_OFFER_METADATA,
} from "@/lib/presets";
import {
  FREE_TEMPLATE_LIMIT,
  mergeProLicense,
  PRO_LICENSE_STORAGE_KEY,
  type StoredProLicense,
} from "@/lib/storage";
import type { StripePlan } from "@/lib/stripe";
import { useLocalStorageState } from "@/lib/useLocalStorageState";
import type {
  CalculationInput,
  CompanyProfile,
  CustomerDetails,
  OfferMetadata,
  SavedTemplate,
} from "@/types/calculator";
import { CalculatorForm } from "./CalculatorForm";
import { LiveCockpit } from "./LiveCockpit";
import { OfferPdfPanel } from "./OfferPdfPanel";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { TemplatesPanel } from "./TemplatesPanel";
import { UpgradeModal } from "./UpgradeModal";

type ActiveTab = "calculator" | "offer" | "templates";

const DEFAULT_DRAFT: CalculationInput = EXAMPLE_TEMPLATE_3D_PRINT.input;
const EMPTY_TEMPLATES: SavedTemplate[] = [];

function mergeDraft(parsed: unknown, fallback: CalculationInput): CalculationInput {
  if (
    parsed &&
    typeof parsed === "object" &&
    Array.isArray((parsed as CalculationInput).materials)
  ) {
    return parsed as CalculationInput;
  }
  return fallback;
}

function mergeCompany(parsed: unknown, fallback: CompanyProfile): CompanyProfile {
  if (parsed && typeof parsed === "object") {
    return { ...fallback, ...(parsed as Partial<CompanyProfile>) };
  }
  return fallback;
}

function mergeCustomer(parsed: unknown, fallback: CustomerDetails): CustomerDetails {
  if (parsed && typeof parsed === "object") {
    return { ...fallback, ...(parsed as Partial<CustomerDetails>) };
  }
  return fallback;
}

function mergeTemplates(parsed: unknown, fallback: SavedTemplate[]): SavedTemplate[] {
  return Array.isArray(parsed) ? (parsed as SavedTemplate[]) : fallback;
}

function mergeOffer(parsed: unknown, fallback: OfferMetadata): OfferMetadata {
  if (parsed && typeof parsed === "object") {
    return { ...fallback, ...(parsed as Partial<OfferMetadata>) };
  }
  return fallback;
}

function cleanCheckoutParamsFromUrl(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.delete("checkout");
  url.searchParams.delete("session_id");
  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState({}, "", nextUrl);
}

export function CalculatorApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("calculator");

  const [input, setInput] = useLocalStorageState<CalculationInput>(
    "ak_active_calculation_v1",
    DEFAULT_DRAFT,
    mergeDraft
  );
  const [company, setCompany] = useLocalStorageState<CompanyProfile>(
    "ak_company_profile_v1",
    DEFAULT_COMPANY_PROFILE,
    mergeCompany
  );
  const [customer, setCustomer] = useLocalStorageState<CustomerDetails>(
    "ak_last_customer_v1",
    DEFAULT_CUSTOMER_DETAILS,
    mergeCustomer
  );
  const [savedTemplates, setSavedTemplates] = useLocalStorageState<SavedTemplate[]>(
    "ak_saved_templates_v1",
    EMPTY_TEMPLATES,
    mergeTemplates
  );
  const [proLicense, setProLicense] = useLocalStorageState<StoredProLicense | null>(
    PRO_LICENSE_STORAGE_KEY,
    null,
    mergeProLicense
  );
  const [offer, setOffer] = useLocalStorageState<OfferMetadata>(
    "ak_offer_metadata_v1",
    STATIC_DEFAULT_OFFER_METADATA,
    mergeOffer,
    createDefaultOfferMetadata
  );

  const isPro = Boolean(proLicense?.active);

  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [checkoutBanner, setCheckoutBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handledCheckoutRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  }, []);

  useEffect(() => {
    if (handledCheckoutRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get("checkout");
    const sessionId = params.get("session_id");

    if (checkoutStatus === "cancel") {
      handledCheckoutRef.current = true;
      cleanCheckoutParamsFromUrl();
      const timerId = window.setTimeout(() => {
        showToast(
          "Checkout abgebrochen – Sie können TARILOX Kalk weiterhin kostenlos nutzen."
        );
      }, 0);
      return () => window.clearTimeout(timerId);
    }

    if (checkoutStatus === "success" && sessionId) {
      handledCheckoutRef.current = true;
      let cancelled = false;

      void (async () => {
        try {
          const response = await fetch("/api/stripe/verify-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId }),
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
                error?: string;
                reason?: string;
              }
            | null;

          if (cancelled) return;

          if (response.ok && data && data.active) {
            const license: StoredProLicense = {
              active: true,
              plan: data.plan,
              email: data.email,
              verifiedAt: data.verifiedAt,
            };
            setProLicense(license);
            const planName =
              license.plan === "lifetime"
                ? "TARILOX Kalk Einmal-Pass"
                : "TARILOX Kalk Pro";
            const msg = `${planName} wurde erfolgreich freigeschaltet! Firmenlogo im PDF, CSV-Export, unbegrenzte Vorlagen und PDF ohne Hinweiszeile sind ab sofort aktiv.`;
            setCheckoutBanner({ type: "success", message: msg });
            showToast(`${planName} erfolgreich aktiviert.`);
          } else {
            setCheckoutBanner({
              type: "error",
              message:
                (data && "error" in data && data.error) ||
                "Ihre Zahlung konnte noch nicht bestätigt werden. Bitte öffnen Sie „Pro-Tarif“ und stellen Sie Pro per E-Mail wieder her.",
            });
          }
        } catch {
          if (!cancelled) {
            setCheckoutBanner({
              type: "error",
              message:
                "Die Zahlungsbestätigung konnte aktuell nicht abgerufen werden. Bitte nutzen Sie im Pro-Fenster die Wiederherstellung per E-Mail.",
            });
          }
        } finally {
          cleanCheckoutParamsFromUrl();
        }
      })();

      return () => {
        cancelled = true;
      };
    }
  }, [setProLicense, showToast]);

  const result = useMemo(() => calculateUnitCosts(input), [input]);
  const tiers = useMemo(() => calculateTieredPrices(input), [input]);

  const handleDownloadPdf = () => {
    try {
      const filename = downloadOfferPdf({
        calculation: input,
        result,
        company,
        customer,
        offer,
        isPro,
      });
      showToast(`PDF erstellt und heruntergeladen: ${filename}`);
    } catch {
      showToast("PDF konnte nicht erstellt werden. Bitte Eingaben prüfen.");
    }
  };

  const handleExportCsv = () => {
    if (!isPro) {
      setUpgradeOpen(true);
      return;
    }
    downloadCalculationCsv(input, result);
    showToast("Kalkulation als CSV exportiert.");
  };

  const handleSaveTemplate = (name: string, category: string) => {
    if (!isPro && savedTemplates.length >= FREE_TEMPLATE_LIMIT) {
      setUpgradeOpen(true);
      return;
    }
    const nextTemplate: SavedTemplate = {
      id: `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category,
      updatedAt: new Date().toISOString(),
      input: structuredClone(input),
    };
    setSavedTemplates((prev) => [nextTemplate, ...prev]);
    showToast(`Vorlage „${name}“ gespeichert.`);
  };

  const handleLoadTemplate = (template: SavedTemplate) => {
    setInput(structuredClone(template.input));
    setActiveTab("calculator");
    showToast(`Vorlage „${template.name}“ geladen.`);
  };

  const handleDuplicateTemplate = (template: SavedTemplate) => {
    if (!isPro && savedTemplates.length >= FREE_TEMPLATE_LIMIT) {
      setUpgradeOpen(true);
      return;
    }
    const copyName = `${template.name} (Kopie)`;
    const copy: SavedTemplate = {
      id: `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: copyName,
      category: template.category,
      updatedAt: new Date().toISOString(),
      input: structuredClone(template.input),
    };
    setSavedTemplates((prev) => [copy, ...prev]);
    showToast(`Vorlage „${copyName}“ angelegt.`);
  };

  const handleDeleteTemplate = (id: string) => {
    setSavedTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast("Vorlage gelöscht.");
  };

  const handleProActivated = (license: StoredProLicense) => {
    setProLicense(license);
    const planName =
      license.plan === "lifetime"
        ? "TARILOX Kalk Einmal-Pass"
        : "TARILOX Kalk Pro";
    showToast(`${planName} erfolgreich aktiviert.`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        isPro={isPro}
        showAppActions
        onOpenUpgrade={() => setUpgradeOpen(true)}
      />

      {/* Compact, Persuasive Landing Header */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                TARILOX · Klare Zahlen. Schnelle Entscheidungen.
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                TARILOX Kalk – Angebots- &amp; Stückkosten-Kalkulator
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                Für Solo-Selbstständige, Handwerk, Einzelfertiger &amp; kleine
                Werkstätten: Berechnen Sie Material, Verschnitt, Arbeits- und
                Rüstzeit sowie Maschinenkosten in Echtzeit – und erstellen Sie
                mit einem Klick ein druckfertiges DIN-A4-Angebot als PDF.
              </p>
            </div>

            {/* Quick-Load Examples */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-full text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:mr-1 sm:w-auto">
                Direkt starten:
              </span>
              <button
                id="hero-preset-3d"
                type="button"
                onClick={() => handleLoadTemplate(EXAMPLE_TEMPLATE_3D_PRINT)}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 cursor-pointer"
              >
                Beispiel: 3D-Druck Kleinserie
              </button>
              <button
                id="hero-preset-craft"
                type="button"
                onClick={() => handleLoadTemplate(EXAMPLE_TEMPLATE_CRAFT)}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 cursor-pointer"
              >
                Beispiel: Handwerks-Montage
              </button>
              <button
                id="hero-reset-empty"
                type="button"
                onClick={() => {
                  setInput(createEmptyCalculation());
                  setActiveTab("calculator");
                  showToast("Leere Kalkulation gestartet.");
                }}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Neu</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pb-12">
        {checkoutBanner ? (
          <div
            role={checkoutBanner.type === "error" ? "alert" : "status"}
            className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xs ${
              checkoutBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  checkoutBanner.type === "success"
                    ? "text-emerald-600"
                    : "text-amber-600"
                }`}
                aria-hidden="true"
              />
              <span>{checkoutBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutBanner(null)}
              aria-label="Hinweis schließen"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-current opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
        {/* Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Arbeitsbereiche"
          className="mb-5 grid grid-cols-3 gap-1 rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-2xs sm:flex sm:items-center sm:gap-1.5"
        >
          <button
            id="tab-calculator"
            role="tab"
            type="button"
            aria-selected={activeTab === "calculator"}
            onClick={() => setActiveTab("calculator")}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-[11px] font-semibold transition-all cursor-pointer sm:px-3.5 sm:text-sm ${
              activeTab === "calculator"
                ? "bg-slate-900 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Calculator className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>Kalkulation</span>
          </button>

          <button
            id="tab-offer"
            role="tab"
            type="button"
            aria-selected={activeTab === "offer"}
            onClick={() => setActiveTab("offer")}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-[11px] font-semibold transition-all cursor-pointer sm:px-3.5 sm:text-sm ${
              activeTab === "offer"
                ? "bg-slate-900 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <FileText className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>Angebot</span>
            <span className="hidden sm:inline">&amp; PDF</span>
          </button>

          <button
            id="tab-templates"
            role="tab"
            type="button"
            aria-selected={activeTab === "templates"}
            onClick={() => setActiveTab("templates")}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-[11px] font-semibold transition-all cursor-pointer sm:px-3.5 sm:text-sm ${
              activeTab === "templates"
                ? "bg-slate-900 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <FolderKanban className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>
              Vorlagen{" "}
              <span
                className={`ml-0.5 rounded px-1 py-0.5 text-[10px] tabular-nums ${
                  activeTab === "templates"
                    ? "bg-white/20 text-white"
                    : "bg-slate-200/80 text-slate-700"
                }`}
              >
                {savedTemplates.length}
              </span>
            </span>
          </button>
        </div>

        {/* Responsive 2-Column Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)]">
          {/* Left Column: Inputs / Offer / Templates */}
          <div className="min-w-0">
            {activeTab === "calculator" ? (
              <CalculatorForm
                input={input}
                result={result}
                onChange={setInput}
              />
            ) : activeTab === "offer" ? (
              <OfferPdfPanel
                calculation={input}
                result={result}
                company={company}
                customer={customer}
                offer={offer}
                isPro={isPro}
                onChangeCompany={setCompany}
                onChangeCustomer={setCustomer}
                onChangeOffer={setOffer}
                onDownloadPdf={handleDownloadPdf}
                onOpenUpgrade={() => setUpgradeOpen(true)}
              />
            ) : (
              <TemplatesPanel
                currentInput={input}
                savedTemplates={savedTemplates}
                isPro={isPro}
                onSaveTemplate={handleSaveTemplate}
                onLoadTemplate={handleLoadTemplate}
                onDuplicateTemplate={handleDuplicateTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                onOpenUpgrade={() => setUpgradeOpen(true)}
              />
            )}
          </div>

          {/* Right Column: Live Cockpit */}
          <div className="min-w-0">
            <LiveCockpit
              input={input}
              result={result}
              tiers={tiers}
              isPro={isPro}
              onSelectQuantity={(quantity) =>
                setInput((prev) => ({ ...prev, quantity }))
              }
              onDownloadPdf={handleDownloadPdf}
              onOpenOfferTab={() => setActiveTab("offer")}
              onOpenTemplatesTab={() => setActiveTab("templates")}
              onExportCsv={handleExportCsv}
            />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Live Summary Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <a href="#live-cockpit" className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-2">
              <span className="truncate font-mono text-base font-bold text-slate-900 tabular-nums">
                {formatCurrency(result.netUnitPrice)}
                <span className="font-sans text-[11px] font-medium text-slate-500">
                  /{input.unitLabel || "Stk."}
                </span>
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                  result.warningLevel === "below_cost"
                    ? "bg-red-100 text-red-800"
                    : result.warningLevel === "low_margin"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {formatPercent(result.actualMarginPercent)}
              </span>
            </div>
            <p className="truncate font-mono text-[11px] text-slate-500 tabular-nums">
              Gesamt: {formatCurrency(result.grossTotal)} · Details ↑
            </p>
          </a>

          <button
            id="mobile-sticky-pdf-btn"
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs active:bg-blue-900 cursor-pointer"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-40 flex max-w-sm items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg lg:bottom-6"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      <UpgradeModal
        open={upgradeOpen}
        proLicense={proLicense}
        onClose={() => setUpgradeOpen(false)}
        onProActivated={handleProActivated}
      />

      <SiteFooter />
    </div>
  );
}
