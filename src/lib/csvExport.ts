import type { CalculationInput, CalculationResult } from "@/types/calculator";
import { getTaxLabel } from "./calculation";
import { formatNumber } from "./format";

function escapeCsvCell(value: string): string {
  const needsQuotes = /[;"\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function buildCalculationCsv(
  input: CalculationInput,
  result: CalculationResult
): string {
  const rows: string[][] = [
    ["Kategorie", "Position", "Wert pro Stück (EUR)", "Wert Gesamt (EUR)", "Hinweis"],
    [
      "Projekt",
      input.projectName || "Unbenanntes Projekt",
      "",
      "",
      `Stückzahl: ${result.quantity} ${input.unitLabel || "Stk."}`,
    ],
    [
      "Material",
      "Materialkosten inkl. Verschnitt",
      formatNumber(result.materialPerUnit),
      formatNumber(result.materialTotal),
      `${input.materials.length} Position(en)`,
    ],
    [
      "Arbeit",
      "Fertigungszeit",
      formatNumber(result.laborExecutionPerUnit),
      formatNumber(result.laborExecutionTotal),
      `${input.labor.duration} ${input.labor.durationUnit === "minutes" ? "Min." : "Std."} × ${formatNumber(input.labor.hourlyRate)} EUR/h`,
    ],
    [
      "Arbeit",
      "Rüstzeit (umgelegt)",
      formatNumber(result.setupPerUnit),
      formatNumber(result.setupTotal),
      `${input.labor.setupDuration} ${input.labor.setupDurationUnit === "minutes" ? "Min." : "Std."} einmalig`,
    ],
    [
      "Maschine",
      "Maschinen- & Energiekosten",
      formatNumber(result.machinePerUnit),
      formatNumber(result.machineTotal),
      `${input.machine.runtime} ${input.machine.runtimeUnit === "minutes" ? "Min." : "Std."} × ${formatNumber(input.machine.hourlyRate)} EUR/h`,
    ],
    [
      "Zusatzkosten",
      "Verpackung, Versand & Fremdleistungen",
      formatNumber(result.additionalPerUnit),
      formatNumber(result.additionalTotal),
      `${input.additionalCosts.length} Position(en)`,
    ],
    [
      "Summe",
      "Selbstkosten",
      formatNumber(result.unitCost),
      formatNumber(result.totalCost),
      "",
    ],
    [
      "Ergebnis",
      "Gewinn (Netto)",
      formatNumber(result.profitPerUnit),
      formatNumber(result.profitTotal),
      `Echte Marge: ${formatNumber(result.actualMarginPercent, 1)} %`,
    ],
    [
      "Preis",
      "Verkaufspreis Netto",
      formatNumber(result.netUnitPrice),
      formatNumber(result.netTotal),
      "",
    ],
    [
      "Steuer",
      getTaxLabel(input.pricing.taxMode),
      formatNumber(result.grossUnitPrice - result.netUnitPrice),
      formatNumber(result.taxAmount),
      "",
    ],
    [
      "Preis",
      "Gesamtpreis Brutto",
      formatNumber(result.grossUnitPrice),
      formatNumber(result.grossTotal),
      "",
    ],
  ];

  // UTF-8 BOM for clean opening in German Excel
  const body = rows
    .map((cols) => cols.map(escapeCsvCell).join(";"))
    .join("\r\n");
  return `\uFEFF${body}`;
}

export function buildCalculationCsvFilename(projectName: string): string {
  const slug = (projectName || "kalkulation")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  return `TARILOX-Kalk_${slug || "kalkulation"}.csv`;
}

export function downloadCalculationCsv(
  input: CalculationInput,
  result: CalculationResult
): void {
  const csv = buildCalculationCsv(input, result);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = buildCalculationCsvFilename(input.projectName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
