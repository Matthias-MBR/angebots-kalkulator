import type {
  AdditionalCostItem,
  CalculationInput,
  CalculationResult,
  CostShares,
  MarginWarningLevel,
  MaterialItem,
  TaxMode,
  TierPriceRow,
  TimeUnit,
} from "@/types/calculator";

export const DEFAULT_TIER_QUANTITIES = [1, 5, 10, 25] as const;
export const LOW_MARGIN_THRESHOLD_PERCENT = 15;
export const MAX_TARGET_MARGIN_PERCENT = 95;

export function toHours(value: number, unit: TimeUnit): number {
  const safe = sanitizeNonNegative(value);
  return unit === "minutes" ? safe / 60 : safe;
}

export function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function sanitizeQuantity(quantity: number): number {
  if (!Number.isFinite(quantity) || quantity < 1) return 1;
  return Math.max(1, Math.round(quantity));
}

export function getTaxRate(taxMode: TaxMode): number {
  switch (taxMode) {
    case "vat_19":
      return 0.19;
    case "vat_7":
      return 0.07;
    case "kleinunternehmer_19":
      return 0;
  }
}

export function getTaxLabel(taxMode: TaxMode): string {
  switch (taxMode) {
    case "vat_19":
      return "19 % MwSt.";
    case "vat_7":
      return "7 % MwSt.";
    case "kleinunternehmer_19":
      return "§ 19 UStG (keine MwSt.)";
  }
}

export function calculateMaterialItemPerUnit(item: MaterialItem): number {
  const unitPrice = sanitizeNonNegative(item.unitPrice);
  const qty = sanitizeNonNegative(item.quantityPerUnit);
  const waste = sanitizeNonNegative(item.wastePercent);
  return unitPrice * qty * (1 + waste / 100);
}

export function calculateAdditionalItemPerUnit(
  item: AdditionalCostItem,
  quantity: number
): number {
  const amount = sanitizeNonNegative(item.amount);
  const qty = sanitizeQuantity(quantity);
  return item.scope === "per_unit" ? amount : amount / qty;
}

export function calculateUnitCosts(input: CalculationInput): CalculationResult {
  const quantity = sanitizeQuantity(input.quantity);

  // 1. Material costs (including waste %)
  const materialPerUnit = input.materials.reduce(
    (sum, item) => sum + calculateMaterialItemPerUnit(item),
    0
  );
  const materialTotal = materialPerUnit * quantity;

  // 2. Labor costs (execution per unit + setup time amortized across order quantity)
  const hourlyRate = sanitizeNonNegative(input.labor.hourlyRate);
  const laborExecutionPerUnit =
    toHours(input.labor.duration, input.labor.durationUnit) * hourlyRate;
  const setupTotal =
    toHours(input.labor.setupDuration, input.labor.setupDurationUnit) *
    hourlyRate;
  const setupPerUnit = setupTotal / quantity;
  const laborExecutionTotal = laborExecutionPerUnit * quantity;
  const laborTotalPerUnit = laborExecutionPerUnit + setupPerUnit;
  const laborTotal = laborExecutionTotal + setupTotal;

  // 3. Machine & energy costs
  const machineHourlyRate = sanitizeNonNegative(input.machine.hourlyRate);
  const machinePerUnit =
    toHours(input.machine.runtime, input.machine.runtimeUnit) *
    machineHourlyRate;
  const machineTotal = machinePerUnit * quantity;

  // 4. Additional costs (per unit or once per order amortized across quantity)
  const additionalPerUnit = input.additionalCosts.reduce(
    (sum, item) => sum + calculateAdditionalItemPerUnit(item, quantity),
    0
  );
  const additionalTotal = input.additionalCosts.reduce((sum, item) => {
    const amount = sanitizeNonNegative(item.amount);
    return sum + (item.scope === "per_unit" ? amount * quantity : amount);
  }, 0);

  // 5. Total self-cost (Selbstkosten)
  const unitCost =
    materialPerUnit + laborTotalPerUnit + machinePerUnit + additionalPerUnit;
  const totalCost =
    materialTotal + laborTotal + machineTotal + additionalTotal;

  // 6. Pricing: target margin (% of net selling price) OR direct custom net unit price
  let netUnitPrice: number;
  if (input.pricing.mode === "target_margin") {
    const clampedMargin = Math.min(
      MAX_TARGET_MARGIN_PERCENT,
      Math.max(0, Number.isFinite(input.pricing.targetMarginPercent) ? input.pricing.targetMarginPercent : 0)
    );
    netUnitPrice = unitCost > 0 ? unitCost / (1 - clampedMargin / 100) : 0;
  } else {
    netUnitPrice = sanitizeNonNegative(input.pricing.customNetUnitPrice);
  }

  const netTotal = netUnitPrice * quantity;
  const taxRate = getTaxRate(input.pricing.taxMode);
  const taxAmount = netTotal * taxRate;
  const grossTotal = netTotal + taxAmount;
  const grossUnitPrice = netUnitPrice * (1 + taxRate);

  const profitPerUnit = netUnitPrice - unitCost;
  const profitTotal = netTotal - totalCost;

  // Actual margin (Handelsspanne / Umsatzrendite): Profit / Net Selling Price
  let actualMarginPercent = 0;
  if (netUnitPrice > 0) {
    actualMarginPercent = (profitPerUnit / netUnitPrice) * 100;
  } else if (unitCost > 0) {
    actualMarginPercent = -100;
  }

  // Markup on self-cost (Kalkulationsaufschlag): Profit / Unit Cost
  const markupPercent =
    unitCost > 0 ? (profitPerUnit / unitCost) * 100 : netUnitPrice > 0 ? 100 : 0;

  // Warning classification
  let warningLevel: MarginWarningLevel = "none";
  if (unitCost > 0 && profitPerUnit < -0.0001) {
    warningLevel = "below_cost";
  } else if (
    (unitCost > 0 || netUnitPrice > 0) &&
    actualMarginPercent < LOW_MARGIN_THRESHOLD_PERCENT - 0.0001
  ) {
    warningLevel = "low_margin";
  }

  // Stacked bar shares (normalized to 100% of net price if profitable, or 100% of unitCost if loss)
  const shares = computeCostShares({
    materialPerUnit,
    laborTotalPerUnit,
    machinePerUnit,
    additionalPerUnit,
    profitPerUnit,
    unitCost,
    netUnitPrice,
  });

  return {
    quantity,
    materialPerUnit,
    laborExecutionPerUnit,
    setupPerUnit,
    laborTotalPerUnit,
    machinePerUnit,
    additionalPerUnit,
    unitCost,
    materialTotal,
    laborExecutionTotal,
    setupTotal,
    laborTotal,
    machineTotal,
    additionalTotal,
    totalCost,
    netUnitPrice,
    grossUnitPrice,
    netTotal,
    taxRate,
    taxAmount,
    grossTotal,
    profitPerUnit,
    profitTotal,
    actualMarginPercent,
    markupPercent,
    warningLevel,
    shares,
  };
}

function computeCostShares(params: {
  materialPerUnit: number;
  laborTotalPerUnit: number;
  machinePerUnit: number;
  additionalPerUnit: number;
  profitPerUnit: number;
  unitCost: number;
  netUnitPrice: number;
}): CostShares {
  const {
    materialPerUnit,
    laborTotalPerUnit,
    machinePerUnit,
    additionalPerUnit,
    profitPerUnit,
    unitCost,
    netUnitPrice,
  } = params;

  const positiveProfit = Math.max(0, profitPerUnit);
  const denominator =
    profitPerUnit >= 0 ? Math.max(netUnitPrice, unitCost) : unitCost;

  if (denominator <= 0) {
    return {
      material: 0,
      labor: 0,
      machine: 0,
      additional: 0,
      profit: 0,
    };
  }

  return {
    material: (materialPerUnit / denominator) * 100,
    labor: (laborTotalPerUnit / denominator) * 100,
    machine: (machinePerUnit / denominator) * 100,
    additional: (additionalPerUnit / denominator) * 100,
    profit: (positiveProfit / denominator) * 100,
  };
}

export function calculateTieredPrices(
  input: CalculationInput,
  tiers: readonly number[] = DEFAULT_TIER_QUANTITIES
): TierPriceRow[] {
  const singleUnitResult = calculateUnitCosts({ ...input, quantity: 1 });
  const baseUnitPrice = singleUnitResult.netUnitPrice;

  return tiers.map((tierQty) => {
    const qty = sanitizeQuantity(tierQty);
    const res = calculateUnitCosts({ ...input, quantity: qty });
    const savingsPerUnitPercent =
      baseUnitPrice > 0
        ? ((baseUnitPrice - res.netUnitPrice) / baseUnitPrice) * 100
        : 0;

    return {
      quantity: qty,
      unitCost: res.unitCost,
      netUnitPrice: res.netUnitPrice,
      netTotal: res.netTotal,
      grossTotal: res.grossTotal,
      actualMarginPercent: res.actualMarginPercent,
      profitTotal: res.profitTotal,
      savingsPerUnitPercent: Math.max(0, savingsPerUnitPercent),
    };
  });
}
