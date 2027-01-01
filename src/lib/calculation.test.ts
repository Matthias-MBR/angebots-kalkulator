import { describe, expect, it } from "vitest";
import {
  calculateTieredPrices,
  calculateUnitCosts,
  getTaxRate,
  toHours,
} from "./calculation";
import { buildCalculationCsv, buildCalculationCsvFilename } from "./csvExport";
import {
  buildFallbackMailtoUrl,
  buildFeedbackPayload,
  FEEDBACK_WEBHOOK_URL,
  submitFeedback,
} from "./feedback";
import { formatCurrency, formatPercent, parseLocalizedNumber } from "./format";
import { buildOfferPdfDocument, FREE_PDF_FOOTER_TEXT } from "./pdfExport";
import {
  createDefaultOfferMetadata,
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_CUSTOMER_DETAILS,
  EXAMPLE_TEMPLATE_3D_PRINT,
} from "./presets";
import type { CalculationInput } from "@/types/calculator";

function createBaseInput(overrides: Partial<CalculationInput> = {}): CalculationInput {
  return {
    projectName: "Testbauteil",
    description: "Präzisionsgefertigtes Bauteil",
    quantity: 10,
    unitLabel: "Stk.",
    materials: [
      {
        id: "m1",
        name: "Aluminium",
        unitPrice: 20,
        quantityPerUnit: 0.5, // 10 EUR base
        unit: "kg",
        wastePercent: 10, // +10% => 11 EUR / unit
      },
    ],
    labor: {
      duration: 30, // 0.5 h * 60 = 30 EUR / unit
      durationUnit: "minutes",
      hourlyRate: 60,
      setupDuration: 60, // 1 h * 60 = 60 EUR total => 6 EUR / unit at qty=10
      setupDurationUnit: "minutes",
    },
    machine: {
      runtime: 0.5, // 0.5 h * 20 = 10 EUR / unit
      runtimeUnit: "hours",
      hourlyRate: 20,
    },
    additionalCosts: [
      {
        id: "a1",
        name: "Verpackung",
        amount: 2,
        scope: "per_unit", // 2 EUR / unit
      },
      {
        id: "a2",
        name: "Versand",
        amount: 10,
        scope: "per_order", // 1 EUR / unit at qty=10
      },
    ],
    pricing: {
      mode: "target_margin",
      targetMarginPercent: 25,
      customNetUnitPrice: 0,
      taxMode: "vat_19",
    },
    ...overrides,
  };
}

describe("calculation engine", () => {
  it("converts minutes and hours accurately", () => {
    expect(toHours(90, "minutes")).toBeCloseTo(1.5, 6);
    expect(toHours(2.5, "hours")).toBeCloseTo(2.5, 6);
    expect(toHours(-10, "minutes")).toBe(0);
  });

  it("calculates unit costs, setup amortization, target margin, and 19% VAT", () => {
    const input = createBaseInput();
    const res = calculateUnitCosts(input);

    // Material: 20 * 0.5 * 1.1 = 11.00
    expect(res.materialPerUnit).toBeCloseTo(11, 5);
    expect(res.materialTotal).toBeCloseTo(110, 5);

    // Labor execution: 30 min @ 60 €/h = 30.00; Setup: 60 min @ 60 €/h = 60 € / 10 = 6.00
    expect(res.laborExecutionPerUnit).toBeCloseTo(30, 5);
    expect(res.setupTotal).toBeCloseTo(60, 5);
    expect(res.setupPerUnit).toBeCloseTo(6, 5);
    expect(res.laborTotalPerUnit).toBeCloseTo(36, 5);

    // Machine: 0.5 h @ 20 €/h = 10.00
    expect(res.machinePerUnit).toBeCloseTo(10, 5);

    // Additional: 2.00 per unit + 10.00 / 10 = 3.00 per unit
    expect(res.additionalPerUnit).toBeCloseTo(3, 5);
    expect(res.additionalTotal).toBeCloseTo(30, 5);

    // Unit self-cost = 11 + 36 + 10 + 3 = 60.00
    expect(res.unitCost).toBeCloseTo(60, 5);
    expect(res.totalCost).toBeCloseTo(600, 5);

    // Target margin 25% => Net Unit Price = 60 / (1 - 0.25) = 80.00
    expect(res.netUnitPrice).toBeCloseTo(80, 5);
    expect(res.profitPerUnit).toBeCloseTo(20, 5);
    expect(res.profitTotal).toBeCloseTo(200, 5);
    expect(res.actualMarginPercent).toBeCloseTo(25, 5);
    expect(res.markupPercent).toBeCloseTo(33.3333, 3);

    // Totals with 19% VAT
    expect(res.netTotal).toBeCloseTo(800, 5);
    expect(res.taxRate).toBe(0.19);
    expect(res.taxAmount).toBeCloseTo(152, 5);
    expect(res.grossTotal).toBeCloseTo(952, 5);
    expect(res.warningLevel).toBe("none");

    // Stacked shares sum to 100%
    const shareSum =
      res.shares.material +
      res.shares.labor +
      res.shares.machine +
      res.shares.additional +
      res.shares.profit;
    expect(shareSum).toBeCloseTo(100, 5);
  });

  it("supports custom net selling price with exact reverse margin calculation and warnings", () => {
    // Low margin (< 15%): unitCost = 60, custom price = 68 => profit = 8, margin = 8/68 = 11.76%
    const lowMarginInput = createBaseInput({
      pricing: {
        mode: "custom_price",
        targetMarginPercent: 30,
        customNetUnitPrice: 68,
        taxMode: "vat_19",
      },
    });
    const lowRes = calculateUnitCosts(lowMarginInput);
    expect(lowRes.netUnitPrice).toBeCloseTo(68, 5);
    expect(lowRes.profitPerUnit).toBeCloseTo(8, 5);
    expect(lowRes.actualMarginPercent).toBeCloseTo((8 / 68) * 100, 5);
    expect(lowRes.warningLevel).toBe("low_margin");

    // Below cost: unitCost = 60, custom price = 50 => profit = -10, margin = -20%
    const lossInput = createBaseInput({
      pricing: {
        mode: "custom_price",
        targetMarginPercent: 30,
        customNetUnitPrice: 50,
        taxMode: "vat_19",
      },
    });
    const lossRes = calculateUnitCosts(lossInput);
    expect(lossRes.profitPerUnit).toBeCloseTo(-10, 5);
    expect(lossRes.profitTotal).toBeCloseTo(-100, 5);
    expect(lossRes.actualMarginPercent).toBeCloseTo(-20, 5);
    expect(lossRes.warningLevel).toBe("below_cost");
    expect(lossRes.shares.profit).toBe(0);
  });

  it("handles 7% VAT and Kleinunternehmer § 19 UStG correctly", () => {
    const vat7 = calculateUnitCosts(
      createBaseInput({
        pricing: {
          mode: "target_margin",
          targetMarginPercent: 25,
          customNetUnitPrice: 0,
          taxMode: "vat_7",
        },
      })
    );
    expect(getTaxRate("vat_7")).toBe(0.07);
    expect(vat7.taxAmount).toBeCloseTo(56, 5);
    expect(vat7.grossTotal).toBeCloseTo(856, 5);

    const ku = calculateUnitCosts(
      createBaseInput({
        pricing: {
          mode: "target_margin",
          targetMarginPercent: 25,
          customNetUnitPrice: 0,
          taxMode: "kleinunternehmer_19",
        },
      })
    );
    expect(ku.taxRate).toBe(0);
    expect(ku.taxAmount).toBe(0);
    expect(ku.grossTotal).toBeCloseTo(ku.netTotal, 5);
    expect(ku.grossUnitPrice).toBeCloseTo(ku.netUnitPrice, 5);
  });

  it("amortizes setup and per-order costs cleanly across tiered quantities (1, 5, 10, 25)", () => {
    const input = createBaseInput();
    const tiers = calculateTieredPrices(input, [1, 5, 10, 25]);

    expect(tiers).toHaveLength(4);
    expect(tiers.map((t) => t.quantity)).toEqual([1, 5, 10, 25]);

    // Fixed order costs = 60 (setup) + 10 (shipping) = 70 EUR
    // Variable unit costs = 11 (material) + 30 (labor) + 10 (machine) + 2 (packaging) = 53 EUR
    // Qty 1: 53 + 70 = 123.00 unitCost
    // Qty 5: 53 + 14 = 67.00 unitCost
    // Qty 10: 53 + 7 = 60.00 unitCost
    // Qty 25: 53 + 2.8 = 55.80 unitCost
    expect(tiers[0].unitCost).toBeCloseTo(123, 5);
    expect(tiers[1].unitCost).toBeCloseTo(67, 5);
    expect(tiers[2].unitCost).toBeCloseTo(60, 5);
    expect(tiers[3].unitCost).toBeCloseTo(55.8, 5);

    // Higher quantity must strictly reduce unit selling price under target_margin
    expect(tiers[0].netUnitPrice).toBeGreaterThan(tiers[1].netUnitPrice);
    expect(tiers[1].netUnitPrice).toBeGreaterThan(tiers[2].netUnitPrice);
    expect(tiers[2].netUnitPrice).toBeGreaterThan(tiers[3].netUnitPrice);

    // Savings at qty 1 is 0%, and positive at qty 25
    expect(tiers[0].savingsPerUnitPercent).toBe(0);
    expect(tiers[3].savingsPerUnitPercent).toBeGreaterThan(50);
  });

  it("guards invalid/negative numbers and clamps extreme target margins safely", () => {
    const weird = createBaseInput({
      quantity: 0,
      pricing: {
        mode: "target_margin",
        targetMarginPercent: 120,
        customNetUnitPrice: -50,
        taxMode: "vat_19",
      },
    });
    const res = calculateUnitCosts(weird);
    expect(res.quantity).toBe(1);
    expect(Number.isFinite(res.netUnitPrice)).toBe(true);
    expect(res.actualMarginPercent).toBeCloseTo(95, 5);
  });

  it("formats German currency and percentages properly", () => {
    expect(formatCurrency(1250).replace(/\s/g, " ")).toBe("1.250,00 €");
    expect(formatCurrency(-0.001).replace(/\s/g, " ")).toBe("0,00 €");
    expect(formatPercent(18.5)).toBe("18,5 %");
    expect(parseLocalizedNumber("12,75")).toBeCloseTo(12.75, 5);
  });

  it("generates valid CSV and PDF output client-side with TARILOX Kalk branding", () => {
    const input = EXAMPLE_TEMPLATE_3D_PRINT.input;
    const result = calculateUnitCosts(input);

    const csv = buildCalculationCsv(input, result);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Selbstkosten");
    expect(csv).toContain("Verkaufspreis Netto");
    expect(buildCalculationCsvFilename("Gehäuse PETG-CF")).toBe(
      "TARILOX-Kalk_gehause-petg-cf.csv"
    );

    expect(FREE_PDF_FOOTER_TEXT).toBe("Erstellt mit TARILOX Kalk");

    const pdf = buildOfferPdfDocument({
      calculation: input,
      result,
      company: DEFAULT_COMPANY_PROFILE,
      customer: DEFAULT_CUSTOMER_DETAILS,
      offer: createDefaultOfferMetadata(),
      isPro: false,
    });
    const arrayBuffer = pdf.output("arraybuffer");
    expect(arrayBuffer.byteLength).toBeGreaterThan(1500);
  });

  it("builds and posts feedback to the n8n webhook and handles timeouts cleanly", async () => {
    expect(FEEDBACK_WEBHOOK_URL).toBe(
      "https://relsseorb.app.n8n.cloud/webhook/werkkalk-feedback"
    );

    const payload = buildFeedbackPayload(
      {
        category: "Feature-Wunsch",
        message: "Bitte Rabattfeld ergänzen",
        email: "kunde@werkstatt.de",
        pageUrl: "https://kalk.tarilox.de/",
      },
      "2027-01-01T12:00:00.000Z"
    );
    expect(payload).toEqual({
      product: "TARILOX Kalk",
      category: "Feature-Wunsch",
      message: "Bitte Rabattfeld ergänzen",
      email: "kunde@werkstatt.de",
      pageUrl: "https://kalk.tarilox.de/",
      submittedAt: "2027-01-01T12:00:00.000Z",
    });

    const mailto = buildFallbackMailtoUrl({
      category: "Bug",
      message: "Testmeldung",
      email: "",
    });
    expect(mailto).toContain("mailto:tarilox@relsseorb.de");
    expect(mailto).toContain("TARILOX%20Kalk");

    let calledUrl = "";
    let calledMethod = "";
    const okResult = await submitFeedback(
      { category: "Frage", message: "Wie funktioniert § 19 UStG?" },
      {
        fetchImpl: async (url, init) => {
          calledUrl = String(url);
          calledMethod = init?.method ?? "";
          return new Response("ok", { status: 200 });
        },
      }
    );
    expect(okResult).toEqual({ ok: true });
    expect(calledUrl).toBe(FEEDBACK_WEBHOOK_URL);
    expect(calledMethod).toBe("POST");

    const timeoutResult = await submitFeedback(
      { category: "Bug", message: "Timeout Test" },
      {
        timeoutMs: 15,
        fetchImpl: (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              const err = new Error("Aborted");
              err.name = "AbortError";
              reject(err);
            });
          }),
      }
    );
    expect(timeoutResult).toEqual({ ok: false, reason: "timeout" });
  });
});
