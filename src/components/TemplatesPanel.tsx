"use client";

import { useState } from "react";
import {
  BookmarkPlus,
  Copy,
  Crown,
  FolderOpen,
  Sparkles,
  Trash2,
} from "lucide-react";
import { calculateUnitCosts } from "@/lib/calculation";
import { formatCurrency, formatPercent } from "@/lib/format";
import { EXAMPLE_TEMPLATES } from "@/lib/presets";
import { FREE_TEMPLATE_LIMIT } from "@/lib/storage";
import type { CalculationInput, SavedTemplate } from "@/types/calculator";

interface TemplatesPanelProps {
  currentInput: CalculationInput;
  savedTemplates: SavedTemplate[];
  isPro: boolean;
  onSaveTemplate: (name: string, category: string) => void;
  onLoadTemplate: (template: SavedTemplate) => void;
  onDuplicateTemplate: (template: SavedTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onOpenUpgrade: () => void;
}

export function TemplatesPanel({
  currentInput,
  savedTemplates,
  isPro,
  onSaveTemplate,
  onLoadTemplate,
  onDuplicateTemplate,
  onDeleteTemplate,
  onOpenUpgrade,
}: TemplatesPanelProps) {
  const [templateName, setTemplateName] = useState(
    currentInput.projectName || ""
  );
  const [category, setCategory] = useState("Eigene Kalkulation");

  const atFreeLimit = !isPro && savedTemplates.length >= FREE_TEMPLATE_LIMIT;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (atFreeLimit) {
      onOpenUpgrade();
      return;
    }
    const finalName =
      templateName.trim() ||
      currentInput.projectName.trim() ||
      "Neue Kalkulation";
    onSaveTemplate(finalName, category.trim() || "Allgemein");
    setTemplateName("");
  };

  return (
    <div className="space-y-5">
      {/* Save Current Calculation */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
                Aktuelle Kalkulation als Vorlage speichern
              </h2>
              <p className="text-xs text-slate-500">
                Lokal in Ihrem Browser gespeichert – jederzeit lad- und
                duplizierbar
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
              atFreeLimit
                ? "bg-amber-100 text-amber-900"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {isPro
              ? `${savedTemplates.length} gespeichert (Pro: unbegrenzt)`
              : `${savedTemplates.length} / ${FREE_TEMPLATE_LIMIT} Free-Vorlagen`}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="template-save-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Vorlagenname
              </label>
              <input
                id="template-save-name"
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={
                  currentInput.projectName || "z. B. Laserzuschnitt Acryl 5 mm"
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="template-save-category"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Kategorie
              </label>
              <input
                id="template-save-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="z. B. 3D-Druck, Montage, Holzbau"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          {atFreeLimit ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <p>
                <strong>Free-Limit erreicht ({FREE_TEMPLATE_LIMIT} Vorlagen):</strong>{" "}
                Mit Pro speichern Sie unbegrenzt viele Vorlagen plus eigenes
                Firmenlogo &amp; CSV-Export.
              </p>
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Crown className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Pro ansehen</span>
              </button>
            </div>
          ) : (
            <button
              id="btn-save-template-submit"
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer sm:text-sm"
            >
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              <span>Aktuelle Kalkulation speichern</span>
            </button>
          )}
        </form>
      </section>

      {/* Own Saved Templates */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
              Meine gespeicherten Vorlagen
            </h2>
            <p className="text-xs text-slate-500">
              Wiederkehrende Aufträge mit einem Klick laden oder duplizieren
            </p>
          </div>
        </div>

        {savedTemplates.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-xs text-slate-500">
            Sie haben noch keine eigenen Vorlagen gespeichert. Speichern Sie oben
            Ihre aktuelle Kalkulation oder kopieren Sie eine der Beispiel-Vorlagen
            darunter.
          </p>
        ) : (
          <div className="space-y-2.5">
            {savedTemplates.map((tpl) => {
              const preview = calculateUnitCosts(tpl.input);
              return (
                <div
                  key={tpl.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {tpl.name}
                      </h3>
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                        {tpl.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                      {preview.quantity} {tpl.input.unitLabel || "Stk."} · Netto{" "}
                      {formatCurrency(preview.netUnitPrice)} /{" "}
                      {tpl.input.unitLabel || "Stk."} · Marge{" "}
                      {formatPercent(preview.actualMarginPercent)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoadTemplate(tpl)}
                      className="inline-flex min-h-[36px] items-center rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
                    >
                      Laden
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateTemplate(tpl)}
                      title="Duplizieren"
                      aria-label={`${tpl.name} duplizieren`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTemplate(tpl.id)}
                      title="Löschen"
                      aria-label={`${tpl.name} löschen`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Built-in Realistic Example Templates */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-[15px]">
              Praxis-Beispiele zum direkten Ausprobieren
            </h2>
            <p className="text-xs text-slate-500">
              Realistische Ausgangswerte für Einzelfertigung und Handwerk
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EXAMPLE_TEMPLATES.map((tpl) => {
            const preview = calculateUnitCosts(tpl.input);
            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <div>
                  <span className="inline-block rounded bg-blue-100/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-800">
                    {tpl.category}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">
                    {tpl.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {tpl.input.projectName}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-700">
                    <span>
                      Menge: <strong>{preview.quantity} Stk.</strong>
                    </span>
                    <span>
                      Netto: <strong>{formatCurrency(preview.netTotal)}</strong>
                    </span>
                    <span>
                      Marge:{" "}
                      <strong className="text-emerald-700">
                        {formatPercent(preview.actualMarginPercent)}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    id={`load-example-${tpl.id}`}
                    type="button"
                    onClick={() => onLoadTemplate(tpl)}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    Beispiel laden
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateTemplate(tpl)}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kopieren</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
