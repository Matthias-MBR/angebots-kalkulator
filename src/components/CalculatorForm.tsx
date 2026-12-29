"use client";

import {
  Clock,
  Cpu,
  Layers,
  Package,
  Percent,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";
import {
  calculateAdditionalItemPerUnit,
  calculateMaterialItemPerUnit,
  DEFAULT_TIER_QUANTITIES,
} from "@/lib/calculation";
import { formatCurrency, formatPercent } from "@/lib/format";
import type {
  AdditionalCostItem,
  CalculationInput,
  CalculationResult,
  MaterialItem,
  TaxMode,
  TimeUnit,
} from "@/types/calculator";
import { NumericInput } from "./NumericInput";

interface CalculatorFormProps {
  input: CalculationInput;
  result: CalculationResult;
  onChange: (next: CalculationInput) => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

const MARGIN_PRESETS = [20, 30, 40, 50] as const;

export function CalculatorForm({
  input,
  result,
  onChange,
}: CalculatorFormProps) {
  const updateMaterial = (id: string, patch: Partial<MaterialItem>) => {
    onChange({
      ...input,
      materials: input.materials.map((m) =>
        m.id === id ? { ...m, ...patch } : m
      ),
    });
  };

  const addMaterial = () => {
    onChange({
      ...input,
      materials: [
        ...input.materials,
        {
          id: makeId("mat"),
          name: "",
          unitPrice: 0,
          quantityPerUnit: 1,
          unit: "Stk.",
          wastePercent: 0,
        },
      ],
    });
  };

  const removeMaterial = (id: string) => {
    onChange({
      ...input,
      materials: input.materials.filter((m) => m.id !== id),
    });
  };

  const updateAdditional = (id: string, patch: Partial<AdditionalCostItem>) => {
    onChange({
      ...input,
      additionalCosts: input.additionalCosts.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const addAdditional = () => {
    onChange({
      ...input,
      additionalCosts: [
        ...input.additionalCosts,
        {
          id: makeId("add"),
          name: "",
          amount: 0,
          scope: "per_order",
        },
      ],
    });
  };

  const removeAdditional = (id: string) => {
    onChange({
      ...input,
      additionalCosts: input.additionalCosts.filter((c) => c.id !== id),
    });
  };

  const switchPricingMode = (mode: "target_margin" | "custom_price") => {
    if (mode === input.pricing.mode) return;
    if (mode === "custom_price") {
      // Pre-fill custom price with current calculated net unit price for seamless transition
      const roundedPrice = Math.round(result.netUnitPrice * 100) / 100;
      onChange({
        ...input,
        pricing: {
          ...input.pricing,
          mode,
          customNetUnitPrice: roundedPrice,
        },
      });
    } else {
      const nextMargin =
        result.actualMarginPercent > 0
          ? Math.min(95, Math.round(result.actualMarginPercent * 10) / 10)
          : input.pricing.targetMarginPercent > 0
            ? input.pricing.targetMarginPercent
            : 25;
      onChange({
        ...input,
        pricing: {
          ...input.pricing,
          mode,
          targetMarginPercent: nextMargin,
        },
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* SECTION 1: Projekt & Stückzahl */}
      <section
        aria-labelledby="section-project-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-project-heading"
                className="text-sm font-bold text-slate-900 sm:text-[15px]"
              >
                1. Projekt &amp; Stückzahl
              </h2>
              <p className="text-xs text-slate-500">
                Basisdaten für Kalkulation und Angebotstext
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="input-project-name"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Projekt- / Produktname
            </label>
            <input
              id="input-project-name"
              type="text"
              value={input.projectName}
              onChange={(e) =>
                onChange({ ...input, projectName: e.target.value })
              }
              placeholder="z. B. Gehäuse-Adapter PETG-CF oder Eichen-Wandregal"
              className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label
              htmlFor="input-project-description"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Leistungsbeschreibung (erscheint im PDF-Angebot)
            </label>
            <textarea
              id="input-project-description"
              rows={2}
              value={input.description}
              onChange={(e) =>
                onChange({ ...input, description: e.target.value })
              }
              placeholder="Material, Oberfläche, Lieferumfang oder Montagehinweis..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_130px]">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="input-quantity"
                  className="text-xs font-semibold text-slate-700"
                >
                  Stückzahl / Auftragsmenge
                </label>
                <div className="flex items-center gap-1">
                  {DEFAULT_TIER_QUANTITIES.map((qty) => (
                    <button
                      key={qty}
                      id={`quick-qty-${qty}`}
                      type="button"
                      onClick={() => onChange({ ...input, quantity: qty })}
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        input.quantity === qty
                          ? "bg-blue-700 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                      }`}
                    >
                      {qty}
                    </button>
                  ))}
                </div>
              </div>
              <NumericInput
                id="input-quantity"
                value={input.quantity}
                onChange={(quantity) =>
                  onChange({ ...input, quantity: Math.max(1, quantity) })
                }
                min={1}
                integer
                suffix={input.unitLabel || "Stk."}
              />
            </div>

            <div>
              <label
                htmlFor="input-unit-label"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Einheit
              </label>
              <input
                id="input-unit-label"
                type="text"
                value={input.unitLabel}
                onChange={(e) =>
                  onChange({ ...input, unitLabel: e.target.value })
                }
                placeholder="Stk."
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs transition-colors hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Materialkosten */}
      <section
        aria-labelledby="section-material-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-material-heading"
                className="text-sm font-bold text-slate-900 sm:text-[15px]"
              >
                2. Materialkosten
              </h2>
              <p className="text-xs text-slate-500">
                Einkaufspreis pro Stück inkl. Verschnitt / Ausschuss
              </p>
            </div>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 tabular-nums">
            {formatCurrency(result.materialPerUnit)} / {input.unitLabel || "Stk."}
          </span>
        </div>

        <div className="space-y-3">
          {input.materials.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-center text-xs text-slate-500">
              Noch keine Materialpositionen hinterlegt.
            </p>
          ) : (
            input.materials.map((item, idx) => {
              const rowCost = calculateMaterialItemPerUnit(item);
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor={`mat-name-${item.id}`}
                        className="sr-only"
                      >
                        Materialposition {idx + 1}
                      </label>
                      <input
                        id={`mat-name-${item.id}`}
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateMaterial(item.id, { name: e.target.value })
                        }
                        placeholder={`Materialposition ${idx + 1} (z. B. Filament, Holz, Schrauben)`}
                        className="w-full min-h-[38px] rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMaterial(item.id)}
                      aria-label={`Materialposition ${item.name || idx + 1} entfernen`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-transparent text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div>
                      <label
                        htmlFor={`mat-price-${item.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-600"
                      >
                        EK-Preis
                      </label>
                      <NumericInput
                        id={`mat-price-${item.id}`}
                        value={item.unitPrice}
                        onChange={(unitPrice) =>
                          updateMaterial(item.id, { unitPrice })
                        }
                        suffix="€"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`mat-qty-${item.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-600"
                      >
                        Menge / {input.unitLabel || "Stk."}
                      </label>
                      <NumericInput
                        id={`mat-qty-${item.id}`}
                        value={item.quantityPerUnit}
                        onChange={(quantityPerUnit) =>
                          updateMaterial(item.id, { quantityPerUnit })
                        }
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`mat-unit-${item.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-600"
                      >
                        Einheit
                      </label>
                      <input
                        id={`mat-unit-${item.id}`}
                        type="text"
                        value={item.unit}
                        onChange={(e) =>
                          updateMaterial(item.id, { unit: e.target.value })
                        }
                        placeholder="kg / m / Stk."
                        className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`mat-waste-${item.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-600"
                      >
                        Verschnitt
                      </label>
                      <NumericInput
                        id={`mat-waste-${item.id}`}
                        value={item.wastePercent}
                        onChange={(wastePercent) =>
                          updateMaterial(item.id, { wastePercent })
                        }
                        max={200}
                        suffix="%"
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-end text-xs text-slate-500">
                    <span>
                      Anteil:{" "}
                      <strong className="font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(rowCost)} / {input.unitLabel || "Stk."}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })
          )}

          <button
            id="btn-add-material"
            type="button"
            onClick={addMaterial}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Materialposition hinzufügen</span>
          </button>
        </div>
      </section>

      {/* SECTION 3: Arbeitszeit & Fertigung */}
      <section
        aria-labelledby="section-labor-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-labor-heading"
                className="text-sm font-bold text-slate-900 sm:text-[15px]"
              >
                3. Arbeitszeit &amp; Fertigung
              </h2>
              <p className="text-xs text-slate-500">
                Fertigungszeit je Stück plus einmalige Rüstzeit
              </p>
            </div>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 tabular-nums">
            {formatCurrency(result.laborTotalPerUnit)} / {input.unitLabel || "Stk."}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="input-labor-duration"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Arbeitszeit pro {input.unitLabel || "Stk."}
            </label>
            <div className="flex gap-2">
              <NumericInput
                id="input-labor-duration"
                value={input.labor.duration}
                onChange={(duration) =>
                  onChange({
                    ...input,
                    labor: { ...input.labor, duration },
                  })
                }
                className="flex-1"
              />
              <TimeUnitToggle
                value={input.labor.durationUnit}
                onChange={(durationUnit) =>
                  onChange({
                    ...input,
                    labor: { ...input.labor, durationUnit },
                  })
                }
                idPrefix="labor-unit"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="input-labor-rate"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Stundensatz (Netto)
            </label>
            <NumericInput
              id="input-labor-rate"
              value={input.labor.hourlyRate}
              onChange={(hourlyRate) =>
                onChange({
                  ...input,
                  labor: { ...input.labor, hourlyRate },
                })
              }
              suffix="€/h"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
              <label
                htmlFor="input-setup-duration"
                className="text-xs font-semibold text-slate-700"
              >
                Rüstzeit / Arbeitsvorbereitung (einmalig pro Auftrag)
              </label>
              <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                Umlage: {formatCurrency(result.setupPerUnit)} / {input.unitLabel || "Stk."} (Gesamt{" "}
                {formatCurrency(result.setupTotal)})
              </span>
            </div>
            <div className="flex gap-2">
              <NumericInput
                id="input-setup-duration"
                value={input.labor.setupDuration}
                onChange={(setupDuration) =>
                  onChange({
                    ...input,
                    labor: { ...input.labor, setupDuration },
                  })
                }
                className="flex-1"
              />
              <TimeUnitToggle
                value={input.labor.setupDurationUnit}
                onChange={(setupDurationUnit) =>
                  onChange({
                    ...input,
                    labor: { ...input.labor, setupDurationUnit },
                  })
                }
                idPrefix="setup-unit"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Maschinen- & Energiekosten */}
      <section
        aria-labelledby="section-machine-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-machine-heading"
                className="text-sm font-bold text-slate-900 sm:text-[15px]"
              >
                4. Maschinen- &amp; Energiekosten
              </h2>
              <p className="text-xs text-slate-500">
                3D-Drucker, CNC, Laser, Werkzeug inkl. Strom &amp; Verschleiß
              </p>
            </div>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 tabular-nums">
            {formatCurrency(result.machinePerUnit)} / {input.unitLabel || "Stk."}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="input-machine-runtime"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Maschinenlaufzeit pro {input.unitLabel || "Stk."}
            </label>
            <div className="flex gap-2">
              <NumericInput
                id="input-machine-runtime"
                value={input.machine.runtime}
                onChange={(runtime) =>
                  onChange({
                    ...input,
                    machine: { ...input.machine, runtime },
                  })
                }
                className="flex-1"
              />
              <TimeUnitToggle
                value={input.machine.runtimeUnit}
                onChange={(runtimeUnit) =>
                  onChange({
                    ...input,
                    machine: { ...input.machine, runtimeUnit },
                  })
                }
                idPrefix="machine-unit"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="input-machine-rate"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Maschinenstundensatz inkl. Strom
            </label>
            <NumericInput
              id="input-machine-rate"
              value={input.machine.hourlyRate}
              onChange={(hourlyRate) =>
                onChange({
                  ...input,
                  machine: { ...input.machine, hourlyRate },
                })
              }
              suffix="€/h"
            />
          </div>
        </div>
      </section>

      {/* SECTION 5: Zusatzkosten */}
      <section
        aria-labelledby="section-additional-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Receipt className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-additional-heading"
                className="text-sm font-bold text-slate-900 sm:text-[15px]"
              >
                5. Zusatzkosten
              </h2>
              <p className="text-xs text-slate-500">
                Verpackung, Versand, Anfahrt oder Fremdleistungen
              </p>
            </div>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 tabular-nums">
            {formatCurrency(result.additionalPerUnit)} / {input.unitLabel || "Stk."}
          </span>
        </div>

        <div className="space-y-3">
          {input.additionalCosts.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-center text-xs text-slate-500">
              Keine Zusatzkosten angelegt (optional für Verpackung, Versand,
              Anfahrt oder Subunternehmer).
            </p>
          ) : (
            input.additionalCosts.map((item, idx) => {
              const perUnitImpact = calculateAdditionalItemPerUnit(
                item,
                input.quantity
              );
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <input
                      id={`add-name-${item.id}`}
                      type="text"
                      aria-label={`Zusatzkosten ${idx + 1} Bezeichnung`}
                      value={item.name}
                      onChange={(e) =>
                        updateAdditional(item.id, { name: e.target.value })
                      }
                      placeholder="z. B. Kartonage, Paketversand, Pulverbeschichtung"
                      className="w-full min-h-[38px] rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                    <button
                      type="button"
                      onClick={() => removeAdditional(item.id)}
                      aria-label={`Zusatzkosten ${item.name || idx + 1} entfernen`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-transparent text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[140px_1fr]">
                    <div>
                      <label
                        htmlFor={`add-amount-${item.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-600"
                      >
                        Betrag (Netto)
                      </label>
                      <NumericInput
                        id={`add-amount-${item.id}`}
                        value={item.amount}
                        onChange={(amount) =>
                          updateAdditional(item.id, { amount })
                        }
                        suffix="€"
                      />
                    </div>

                    <div>
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Berechnungsart
                      </span>
                      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateAdditional(item.id, { scope: "per_unit" })
                          }
                          className={`min-h-[34px] rounded-md px-2 text-xs font-semibold transition-colors cursor-pointer ${
                            item.scope === "per_unit"
                              ? "bg-slate-900 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          Pro {input.unitLabel || "Stk."}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateAdditional(item.id, { scope: "per_order" })
                          }
                          className={`min-h-[34px] rounded-md px-2 text-xs font-semibold transition-colors cursor-pointer ${
                            item.scope === "per_order"
                              ? "bg-slate-900 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          Einmalig / Auftrag
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-end text-xs text-slate-500">
                    <span>
                      Umlage:{" "}
                      <strong className="font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(perUnitImpact)} / {input.unitLabel || "Stk."}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })
          )}

          <button
            id="btn-add-additional"
            type="button"
            onClick={addAdditional}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Zusatzkosten hinzufügen</span>
          </button>
        </div>
      </section>

      {/* SECTION 6: Preisbildung & Steuer */}
      <section
        aria-labelledby="section-pricing-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Percent className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-pricing-heading"
                className="text-sm font-bold text-slate-900 sm:text-[15px]"
              >
                6. Preisbildung &amp; Umsatzsteuer
              </h2>
              <p className="text-xs text-slate-500">
                Zielmarge festlegen oder Wunschpreis rückrechnen
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 p-1">
            <button
              id="btn-mode-target-margin"
              type="button"
              onClick={() => switchPricingMode("target_margin")}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                input.pricing.mode === "target_margin"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Zielmarge (%)
            </button>
            <button
              id="btn-mode-custom-price"
              type="button"
              onClick={() => switchPricingMode("custom_price")}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                input.pricing.mode === "custom_price"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Wunschpreis (Netto)
            </button>
          </div>

          {input.pricing.mode === "target_margin" ? (
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="input-target-margin"
                  className="text-xs font-semibold text-slate-700"
                >
                  Zielmarge (Gewinnanteil am Netto-VK)
                </label>
                <div className="flex items-center gap-1">
                  {MARGIN_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...input,
                          pricing: { ...input.pricing, targetMarginPercent: m },
                        })
                      }
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        Math.abs(input.pricing.targetMarginPercent - m) < 0.05
                          ? "bg-emerald-700 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {m} %
                    </button>
                  ))}
                </div>
              </div>
              <NumericInput
                id="input-target-margin"
                value={input.pricing.targetMarginPercent}
                onChange={(targetMarginPercent) =>
                  onChange({
                    ...input,
                    pricing: { ...input.pricing, targetMarginPercent },
                  })
                }
                min={0}
                max={95}
                suffix="%"
              />
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                Entspricht einem Kalkulationsaufschlag von{" "}
                <strong className="font-semibold text-slate-700">
                  {formatPercent(result.markupPercent)}
                </strong>{" "}
                auf die Selbstkosten.
              </p>
            </div>
          ) : (
            <div>
              <label
                htmlFor="input-custom-price"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Wunsch-Verkaufspreis (Netto pro {input.unitLabel || "Stk."})
              </label>
              <NumericInput
                id="input-custom-price"
                value={input.pricing.customNetUnitPrice}
                onChange={(customNetUnitPrice) =>
                  onChange({
                    ...input,
                    pricing: { ...input.pricing, customNetUnitPrice },
                  })
                }
                min={0}
                suffix="€"
              />
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                Rückgerechnete echte Marge:{" "}
                <strong
                  className={`font-semibold ${
                    result.warningLevel === "below_cost"
                      ? "text-red-700"
                      : result.warningLevel === "low_margin"
                        ? "text-amber-700"
                        : "text-emerald-700"
                  }`}
                >
                  {formatPercent(result.actualMarginPercent)}
                </strong>{" "}
                ({formatCurrency(result.profitPerUnit)} Gewinn / {input.unitLabel || "Stk."})
              </p>
            </div>
          )}

          {/* Tax Selection */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Steuerregelung im Angebot
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  {
                    value: "vat_19",
                    title: "19 % MwSt.",
                    sub: "Regelsteuersatz",
                  },
                  {
                    value: "vat_7",
                    title: "7 % MwSt.",
                    sub: "Ermäßigter Satz",
                  },
                  {
                    value: "kleinunternehmer_19",
                    title: "§ 19 UStG",
                    sub: "Kleinunternehmer",
                  },
                ] as Array<{ value: TaxMode; title: string; sub: string }>
              ).map((option) => {
                const active = input.pricing.taxMode === option.value;
                return (
                  <button
                    key={option.value}
                    id={`btn-tax-${option.value}`}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...input,
                        pricing: { ...input.pricing, taxMode: option.value },
                      })
                    }
                    className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? "border-blue-600 bg-blue-50/70 text-blue-950 ring-1 ring-blue-600"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-bold">{option.title}</span>
                    <span className="text-[11px] text-slate-500">
                      {option.sub}
                    </span>
                  </button>
                );
              })}
            </div>
            {input.pricing.taxMode === "kleinunternehmer_19" ? (
              <p className="mt-2 rounded-md bg-slate-100 px-3 py-2 text-xs text-slate-600">
                Im PDF-Angebot wird keine Umsatzsteuer ausgewiesen und der
                gesetzliche Hinweis „Gemäß § 19 UStG wird keine Umsatzsteuer
                berechnet.“ automatisch ergänzt.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

interface TimeUnitToggleProps {
  value: TimeUnit;
  onChange: (next: TimeUnit) => void;
  idPrefix: string;
}

function TimeUnitToggle({ value, onChange, idPrefix }: TimeUnitToggleProps) {
  return (
    <div className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-100 p-0.5">
      <button
        id={`${idPrefix}-minutes`}
        type="button"
        onClick={() => onChange("minutes")}
        className={`min-h-[38px] rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
          value === "minutes"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        Min.
      </button>
      <button
        id={`${idPrefix}-hours`}
        type="button"
        onClick={() => onChange("hours")}
        className={`min-h-[38px] rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
          value === "hours"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        Std.
      </button>
    </div>
  );
}
