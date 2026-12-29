"use client";

import { useRef } from "react";
import {
  Building2,
  CheckCircle2,
  Crown,
  FileDown,
  FileText,
  ImagePlus,
  RefreshCw,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  addDaysToIsoDate,
  formatCurrency,
  formatGermanDate,
  formatInteger,
  generateDefaultOfferNumber,
} from "@/lib/format";
import type {
  CalculationInput,
  CalculationResult,
  CompanyProfile,
  CustomerDetails,
  OfferMetadata,
} from "@/types/calculator";
import { NumericInput } from "./NumericInput";

interface OfferPdfPanelProps {
  calculation: CalculationInput;
  result: CalculationResult;
  company: CompanyProfile;
  customer: CustomerDetails;
  offer: OfferMetadata;
  isPro: boolean;
  onChangeCompany: (next: CompanyProfile) => void;
  onChangeCustomer: (next: CustomerDetails) => void;
  onChangeOffer: (next: OfferMetadata) => void;
  onDownloadPdf: () => void;
  onOpenUpgrade: () => void;
}

export function OfferPdfPanel({
  calculation,
  result,
  company,
  customer,
  offer,
  isPro,
  onChangeCompany,
  onChangeCustomer,
  onChangeOffer,
  onDownloadPdf,
  onOpenUpgrade,
}: OfferPdfPanelProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const validUntilIso = addDaysToIsoDate(offer.offerDate, offer.validityDays);
  const isKleinunternehmer =
    calculation.pricing.taxMode === "kleinunternehmer_19";

  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChangeCompany({ ...company, logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Live DIN-A4 Compact Document Preview + Instant Download */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
              DIN-A4 Angebots-Vorschau
            </h2>
            <p className="text-xs text-slate-500">
              Druckfertiges PDF direkt im Browser – ohne Server, ohne Upload
            </p>
          </div>
          <button
            id="offer-tab-download-pdf-btn"
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 cursor-pointer sm:text-sm"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>Angebot als PDF herunterladen</span>
          </button>
        </div>

        {/* Crisp Paper Preview */}
        <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-4 shadow-inner sm:p-6">
          <div className="mb-4 h-1 w-full rounded-full bg-blue-700" />
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {company.companyName || "Ihr Unternehmen"}
              </p>
              <p className="text-[11px] text-slate-500">
                {[company.street, company.postalCity, company.email]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {isPro && company.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={company.logoDataUrl}
                alt="Firmenlogo Vorschau"
                className="max-h-10 max-w-[140px] object-contain"
              />
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <p className="text-[10px] text-slate-400 underline decoration-slate-300 underline-offset-2">
                {[company.companyName, company.street, company.postalCity]
                  .filter(Boolean)
                  .join(" - ")}
              </p>
              <p className="mt-1.5 font-semibold text-slate-900">
                {customer.companyOrName || "Kunde / Empfänger"}
              </p>
              {customer.contactPerson ? (
                <p className="text-slate-600">{customer.contactPerson}</p>
              ) : null}
              {customer.street ? (
                <p className="text-slate-600">{customer.street}</p>
              ) : null}
              {customer.postalCity ? (
                <p className="text-slate-600">{customer.postalCity}</p>
              ) : null}
            </div>

            <div className="rounded-md bg-slate-100/80 p-3 text-[11px] tabular-nums">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Angebotsnr.:</span>
                <span className="font-semibold text-slate-900">
                  {offer.offerNumber}
                </span>
              </div>
              <div className="mt-1 flex justify-between gap-2">
                <span className="text-slate-500">Datum:</span>
                <span className="font-semibold text-slate-900">
                  {formatGermanDate(offer.offerDate)}
                </span>
              </div>
              <div className="mt-1 flex justify-between gap-2">
                <span className="text-slate-500">Gültig bis:</span>
                <span className="font-semibold text-slate-900">
                  {formatGermanDate(validUntilIso)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-900 text-[11px] text-white">
                  <th className="rounded-l-sm px-2.5 py-1.5">Pos.</th>
                  <th className="px-2.5 py-1.5">Leistung</th>
                  <th className="px-2.5 py-1.5 text-right">Menge</th>
                  <th className="px-2.5 py-1.5 text-right">Einzel</th>
                  <th className="rounded-r-sm px-2.5 py-1.5 text-right">
                    Gesamt
                  </th>
                </tr>
              </thead>
              <tbody className="border-b border-slate-200">
                <tr>
                  <td className="px-2.5 py-2.5 align-top font-semibold text-slate-800">
                    1
                  </td>
                  <td className="px-2.5 py-2.5 align-top">
                    <p className="font-semibold text-slate-900">
                      {calculation.projectName || "Individuelle Fertigung"}
                    </p>
                    {calculation.description ? (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {calculation.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {formatInteger(result.quantity)}{" "}
                    {calculation.unitLabel || "Stk."}
                  </td>
                  <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {formatCurrency(result.netUnitPrice)}
                  </td>
                  <td className="px-2.5 py-2.5 align-top text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                    {formatCurrency(result.netTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-3 ml-auto max-w-[260px] space-y-1 text-xs font-mono tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">
                {isKleinunternehmer ? "Zwischensumme" : "Netto"}
              </span>
              <span>{formatCurrency(result.netTotal)}</span>
            </div>
            {!isKleinunternehmer ? (
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">
                  zzgl. {Math.round(result.taxRate * 100)} % MwSt.
                </span>
                <span>{formatCurrency(result.taxAmount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between rounded bg-slate-100 px-2 py-1 font-bold text-slate-900">
              <span className="font-sans">
                {isKleinunternehmer ? "Gesamtbetrag" : "Gesamt Brutto"}
              </span>
              <span className="text-blue-700">
                {formatCurrency(result.grossTotal)}
              </span>
            </div>
          </div>

          {isKleinunternehmer ? (
            <p className="mt-3 text-[11px] italic text-slate-600">
              Hinweis: Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[10px] text-slate-400">
            <span>
              {[company.bankName, company.iban].filter(Boolean).join(" · ") ||
                "Bankverbindung in der Fußzeile"}
            </span>
            {!isPro ? (
              <span className="italic">
                Erstellt mit Angebots- &amp; Stückkosten-Kalkulator (Free)
              </span>
            ) : (
              <span className="font-medium text-emerald-700">
                Pro-PDF ohne Hinweiszeile
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Eigene Firmendaten (persisted in localStorage) */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
                Eigene Firmendaten &amp; Briefkopf
              </h2>
              <p className="text-xs text-slate-500">
                Werden dauerhaft lokal im Browser (localStorage) gespeichert
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Auto-Speichern aktiv
          </span>
        </div>

        {/* Pro Logo Upload Row */}
        <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-800">
                  Eigenes Firmenlogo im PDF
                </span>
                {!isPro ? (
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                    PRO
                  </span>
                ) : null}
              </div>
              <p className="text-[11px] text-slate-500">
                PNG oder JPG (wird lokal gespeichert und oben rechts im Briefkopf
                platziert)
              </p>
            </div>

            {isPro ? (
              <div className="flex items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => handleLogoFile(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{company.logoDataUrl ? "Logo ändern" : "Logo wählen"}</span>
                </button>
                {company.logoDataUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCompany({ ...company, logoDataUrl: null })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : (
              <button
                id="btn-logo-upgrade-prompt"
                type="button"
                onClick={onOpenUpgrade}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                <Crown className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>Mit Pro freischalten</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field
            id="company-name"
            label="Firmenname / Name"
            value={company.companyName}
            onChange={(companyName) =>
              onChangeCompany({ ...company, companyName })
            }
          />
          <Field
            id="company-contact"
            label="Inhaber / Ansprechpartner"
            value={company.contactName}
            onChange={(contactName) =>
              onChangeCompany({ ...company, contactName })
            }
          />
          <Field
            id="company-street"
            label="Straße & Hausnummer"
            value={company.street}
            onChange={(street) => onChangeCompany({ ...company, street })}
          />
          <Field
            id="company-city"
            label="PLZ & Ort"
            value={company.postalCity}
            onChange={(postalCity) =>
              onChangeCompany({ ...company, postalCity })
            }
          />
          <Field
            id="company-email"
            label="E-Mail"
            type="email"
            value={company.email}
            onChange={(email) => onChangeCompany({ ...company, email })}
          />
          <Field
            id="company-phone"
            label="Telefon"
            value={company.phone}
            onChange={(phone) => onChangeCompany({ ...company, phone })}
          />
          <Field
            id="company-website"
            label="Website (optional)"
            value={company.website}
            onChange={(website) => onChangeCompany({ ...company, website })}
          />
          <Field
            id="company-taxid"
            label="Steuernummer / USt-IdNr."
            value={company.taxId}
            onChange={(taxId) => onChangeCompany({ ...company, taxId })}
          />
          <Field
            id="company-bank"
            label="Bankname"
            value={company.bankName}
            onChange={(bankName) => onChangeCompany({ ...company, bankName })}
          />
          <Field
            id="company-iban"
            label="IBAN"
            value={company.iban}
            onChange={(iban) => onChangeCompany({ ...company, iban })}
          />
          <Field
            id="company-bic"
            label="BIC (optional)"
            value={company.bic}
            onChange={(bic) => onChangeCompany({ ...company, bic })}
          />
          <Field
            id="company-footer"
            label="Zusätzliche Fußzeile"
            value={company.footerNote}
            onChange={(footerNote) =>
              onChangeCompany({ ...company, footerNote })
            }
          />
        </div>
      </section>

      {/* Kundendaten */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
              Kundendaten (Empfänger)
            </h2>
            <p className="text-xs text-slate-500">
              Erscheinen im DIN-5008-Adressfeld des PDF-Angebots
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field
            id="customer-name"
            label="Firma oder Name des Kunden"
            value={customer.companyOrName}
            onChange={(companyOrName) =>
              onChangeCustomer({ ...customer, companyOrName })
            }
          />
          <Field
            id="customer-contact"
            label="Ansprechpartner (optional)"
            value={customer.contactPerson}
            onChange={(contactPerson) =>
              onChangeCustomer({ ...customer, contactPerson })
            }
          />
          <Field
            id="customer-street"
            label="Straße & Hausnummer"
            value={customer.street}
            onChange={(street) => onChangeCustomer({ ...customer, street })}
          />
          <Field
            id="customer-city"
            label="PLZ & Ort"
            value={customer.postalCity}
            onChange={(postalCity) =>
              onChangeCustomer({ ...customer, postalCity })
            }
          />
          <div className="sm:col-span-2">
            <Field
              id="customer-email"
              label="Kunden-E-Mail (optional)"
              type="email"
              value={customer.email}
              onChange={(email) => onChangeCustomer({ ...customer, email })}
            />
          </div>
        </div>
      </section>

      {/* Angebotsdetails & Konditionen */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
              Angebotsnummer, Gültigkeit &amp; Konditionen
            </h2>
            <p className="text-xs text-slate-500">
              Automatisch generierte Angebotsnummer und individuelle Texte
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="offer-number"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Angebotsnummer
            </label>
            <div className="flex gap-1.5">
              <input
                id="offer-number"
                type="text"
                value={offer.offerNumber}
                onChange={(e) =>
                  onChangeOffer({ ...offer, offerNumber: e.target.value })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              <button
                type="button"
                title="Neue Angebotsnummer generieren"
                aria-label="Neue Angebotsnummer generieren"
                onClick={() =>
                  onChangeOffer({
                    ...offer,
                    offerNumber: `${generateDefaultOfferNumber().slice(0, -2)}${String(
                      Math.floor(Math.random() * 89) + 10
                    )}`,
                  })
                }
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="offer-date"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Angebotsdatum
            </label>
            <input
              id="offer-date"
              type="date"
              value={offer.offerDate}
              onChange={(e) =>
                onChangeOffer({ ...offer, offerDate: e.target.value })
              }
              className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label
              htmlFor="offer-validity"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Gültigkeit (Tage)
            </label>
            <NumericInput
              id="offer-validity"
              value={offer.validityDays}
              onChange={(validityDays) =>
                onChangeOffer({
                  ...offer,
                  validityDays: Math.max(1, validityDays),
                })
              }
              min={1}
              max={365}
              integer
              suffix="Tage"
            />
          </div>
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <label
              htmlFor="offer-payment-terms"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Zahlungsbedingungen
            </label>
            <input
              id="offer-payment-terms"
              type="text"
              value={offer.paymentTerms}
              onChange={(e) =>
                onChangeOffer({ ...offer, paymentTerms: e.target.value })
              }
              className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label
              htmlFor="offer-intro"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Einleitungstext
            </label>
            <textarea
              id="offer-intro"
              rows={2}
              value={offer.introText}
              onChange={(e) =>
                onChangeOffer({ ...offer, introText: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 cursor-pointer">
            <input
              id="offer-include-breakdown"
              type="checkbox"
              checked={offer.includeCostBreakdownNote}
              onChange={(e) =>
                onChangeOffer({
                  ...offer,
                  includeCostBreakdownNote: e.target.checked,
                })
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-xs text-slate-700">
              <strong className="font-semibold text-slate-900">
                Verwendete Materialien &amp; Zusatzleistungen im Positionstext
                nennen
              </strong>
              <span className="block text-[11px] text-slate-500">
                Zeigt dem Kunden transparent den Leistungsumfang – Ihre internen
                Einkaufspreise und Margen bleiben dabei stets vertraulich.
              </span>
            </span>
          </label>
        </div>
      </section>
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}

function Field({ id, label, value, onChange, type = "text" }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-xs font-semibold text-slate-700"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs transition-colors hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
      />
    </div>
  );
}
