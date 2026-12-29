"use client";

import {
  AlertTriangle,
  BookmarkPlus,
  Crown,
  FileDown,
  FileSpreadsheet,
  FileText,
  TrendingDown,
} from "lucide-react";
import { formatCurrency, formatInteger, formatPercent } from "@/lib/format";
import type {
  CalculationInput,
  CalculationResult,
  TierPriceRow,
} from "@/types/calculator";

interface LiveCockpitProps {
  input: CalculationInput;
  result: CalculationResult;
  tiers: TierPriceRow[];
  isPro: boolean;
  onSelectQuantity: (qty: number) => void;
  onDownloadPdf: () => void;
  onOpenOfferTab: () => void;
  onOpenTemplatesTab: () => void;
  onExportCsv: () => void;
}

export function LiveCockpit({
  input,
  result,
  tiers,
  isPro,
  onSelectQuantity,
  onDownloadPdf,
  onOpenOfferTab,
  onOpenTemplatesTab,
  onExportCsv,
}: LiveCockpitProps) {
  const unit = input.unitLabel || "Stk.";
  const isKleinunternehmer =
    input.pricing.taxMode === "kleinunternehmer_19";

  const breakdownRows = [
    {
      label: "Material",
      colorClass: "bg-blue-800",
      perUnit: result.materialPerUnit,
      total: result.materialTotal,
      share: result.shares.material,
    },
    {
      label: "Arbeit & Rüstung",
      colorClass: "bg-sky-600",
      perUnit: result.laborTotalPerUnit,
      total: result.laborTotal,
      share: result.shares.labor,
    },
    {
      label: "Maschine & Energie",
      colorClass: "bg-slate-600",
      perUnit: result.machinePerUnit,
      total: result.machineTotal,
      share: result.shares.machine,
    },
    {
      label: "Zusatzkosten",
      colorClass: "bg-amber-600",
      perUnit: result.additionalPerUnit,
      total: result.additionalTotal,
      share: result.shares.additional,
    },
    {
      label: "Gewinn (Netto)",
      colorClass: "bg-emerald-600",
      perUnit: Math.max(0, result.profitPerUnit),
      total: Math.max(0, result.profitTotal),
      share: result.shares.profit,
    },
  ];

  return (
    <aside
      id="live-cockpit"
      aria-label="Live-Ergebnis-Cockpit"
      className="space-y-4 lg:sticky lg:top-20"
    >
      {/* Margin Warning Banner */}
      {result.warningLevel === "below_cost" ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-3.5 text-red-900 shadow-2xs"
        >
          <TrendingDown
            className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
            aria-hidden="true"
          />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-red-800">
              Achtung: Kalkulation unter Selbstkosten!
            </p>
            <p className="mt-0.5 text-red-700 tabular-nums">
              Sie machen aktuell{" "}
              <strong>{formatCurrency(Math.abs(result.profitTotal))}</strong>{" "}
              Verlust auf diesen Auftrag ({formatCurrency(result.profitPerUnit)}{" "}
              / {unit}). Erhöhen Sie den Verkaufspreis oder prüfen Sie Ihre
              Kosten.
            </p>
          </div>
        </div>
      ) : result.warningLevel === "low_margin" ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950 shadow-2xs"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-amber-900">
              Niedrige Marge (unter 15 %)
            </p>
            <p className="mt-0.5 text-amber-800 tabular-nums">
              Ihre aktuelle Marge liegt bei{" "}
              <strong>{formatPercent(result.actualMarginPercent)}</strong>. Bei
              unerwartetem Mehraufwand, Ausschuss oder Rabatt schmilzt Ihr
              Gewinn schnell auf null.
            </p>
          </div>
        </div>
      ) : null}

      {/* Main Price & KPI Cockpit Card */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Netto-Verkaufspreis / {unit}
            </p>
            <p
              id="kpi-net-unit-price"
              className="mt-1 font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums"
            >
              {formatCurrency(result.netUnitPrice)}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              Selbstkosten:{" "}
              <strong className="font-semibold text-slate-700">
                {formatCurrency(result.unitCost)}
              </strong>{" "}
              / {unit}
            </p>
          </div>

          <div
            className={`rounded-lg px-2.5 py-1.5 text-right tabular-nums ${
              result.warningLevel === "below_cost"
                ? "bg-red-50 text-red-700 border border-red-200"
                : result.warningLevel === "low_margin"
                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                  : "bg-emerald-50 text-emerald-800 border border-emerald-200"
            }`}
          >
            <span className="block text-[10px] font-semibold uppercase tracking-wider opacity-80">
              Echte Marge
            </span>
            <span
              id="kpi-actual-margin"
              className="font-mono text-base font-bold"
            >
              {formatPercent(result.actualMarginPercent)}
            </span>
          </div>
        </div>

        {/* Order Totals */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">
              Gesamt Netto ({formatInteger(result.quantity)} {unit})
            </p>
            <p
              id="kpi-net-total"
              className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums sm:text-lg"
            >
              {formatCurrency(result.netTotal)}
            </p>
          </div>

          <div className="rounded-lg border border-blue-200/80 bg-blue-50/50 p-3">
            <p className="text-[11px] font-medium text-blue-800">
              {isKleinunternehmer
                ? "Gesamt (§ 19 UStG)"
                : `Gesamt Brutto (${Math.round(result.taxRate * 100)} %)`}
            </p>
            <p
              id="kpi-gross-total"
              className="mt-0.5 font-mono text-base font-bold text-blue-900 tabular-nums sm:text-lg"
            >
              {formatCurrency(result.grossTotal)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">
              Selbstkosten gesamt
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800 tabular-nums">
              {formatCurrency(result.totalCost)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">
              Absoluter Gewinn
            </p>
            <p
              id="kpi-profit-total"
              className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                result.profitTotal < 0
                  ? "text-red-700"
                  : result.profitTotal === 0
                    ? "text-slate-700"
                    : "text-emerald-700"
              }`}
            >
              {result.profitTotal > 0 ? "+" : ""}
              {formatCurrency(result.profitTotal)}
            </p>
          </div>
        </div>

        {/* Stacked Cost Distribution Bar */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Kosten- &amp; Gewinnverteilung
            </span>
            <span className="text-[11px] text-slate-500">pro {unit}</span>
          </div>

          <div
            aria-label="Gestapelter Kostenbalken"
            className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            {breakdownRows.map((row) =>
              row.share > 0.2 ? (
                <div
                  key={row.label}
                  style={{ width: `${row.share}%` }}
                  title={`${row.label}: ${formatCurrency(row.perUnit)} (${formatPercent(row.share)})`}
                  className={`${row.colorClass} transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
                />
              ) : null
            )}
          </div>

          <ul className="mt-3 space-y-1.5">
            {breakdownRows.map((row) => (
              <li
                key={row.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-xs ${row.colorClass}`}
                    aria-hidden="true"
                  />
                  <span>{row.label}</span>
                </span>
                <span className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(row.perUnit)}
                  </span>
                  <span className="w-12 text-right text-[11px] text-slate-500">
                    {formatPercent(row.share)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Primary CTA Buttons */}
        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
          <button
            id="cockpit-download-pdf-btn"
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 active:bg-blue-900 cursor-pointer"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>Angebot als PDF herunterladen</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              id="cockpit-edit-offer-btn"
              type="button"
              onClick={onOpenOfferTab}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Angebotsdaten</span>
            </button>

            <button
              id="cockpit-save-template-btn"
              type="button"
              onClick={onOpenTemplatesTab}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Als Vorlage</span>
            </button>
          </div>

          <button
            id="cockpit-export-csv-btn"
            type="button"
            onClick={onExportCsv}
            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Kalkulation als CSV exportieren</span>
            {!isPro ? (
              <span className="ml-1 inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                PRO
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Staffelpreis-Vorschau */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Staffelpreis-Vorschau
            </h3>
            <p className="text-[11px] text-slate-500">
              Klicken zum Übernehmen – Rüst- &amp; Einmalkosten werden umgelegt
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-1.5 pr-2">Menge</th>
                <th className="py-1.5 px-2 text-right">Selbstk./{unit}</th>
                <th className="py-1.5 px-2 text-right">Netto/{unit}</th>
                <th className="py-1.5 pl-2 text-right">
                  {input.pricing.mode === "custom_price" ? "Marge" : "Vorteil"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {tiers.map((tier) => {
                const isSelected = tier.quantity === result.quantity;
                return (
                  <tr
                    key={tier.quantity}
                    onClick={() => onSelectQuantity(tier.quantity)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-blue-50/80 font-semibold text-blue-950"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <td className="py-2 pr-2 font-sans font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <span>
                          {tier.quantity} {unit}
                        </span>
                        {isSelected ? (
                          <span className="rounded bg-blue-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            aktiv
                          </span>
                        ) : null}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right text-slate-600">
                      {formatCurrency(tier.unitCost)}
                    </td>
                    <td className="py-2 px-2 text-right font-semibold text-slate-900">
                      {formatCurrency(tier.netUnitPrice)}
                    </td>
                    <td className="py-2 pl-2 text-right">
                      {input.pricing.mode === "custom_price" ? (
                        <span
                          className={
                            tier.actualMarginPercent < 0
                              ? "text-red-700"
                              : tier.actualMarginPercent < 15
                                ? "text-amber-700"
                                : "text-emerald-700"
                          }
                        >
                          {formatPercent(tier.actualMarginPercent)}
                        </span>
                      ) : tier.savingsPerUnitPercent > 0.1 ? (
                        <span className="text-emerald-700">
                          -{formatPercent(tier.savingsPerUnitPercent)}
                        </span>
                      ) : (
                        <span className="text-slate-400">Basis</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </aside>
  );
}
