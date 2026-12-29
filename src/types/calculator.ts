export type TimeUnit = "minutes" | "hours";

export type AdditionalCostScope = "per_unit" | "per_order";

export type PricingMode = "target_margin" | "custom_price";

export type TaxMode = "vat_19" | "vat_7" | "kleinunternehmer_19";

export interface MaterialItem {
  id: string;
  name: string;
  unitPrice: number;
  quantityPerUnit: number;
  unit: string;
  wastePercent: number;
}

export interface LaborInput {
  duration: number;
  durationUnit: TimeUnit;
  hourlyRate: number;
  setupDuration: number;
  setupDurationUnit: TimeUnit;
}

export interface MachineInput {
  runtime: number;
  runtimeUnit: TimeUnit;
  hourlyRate: number;
}

export interface AdditionalCostItem {
  id: string;
  name: string;
  amount: number;
  scope: AdditionalCostScope;
}

export interface PricingInput {
  mode: PricingMode;
  targetMarginPercent: number;
  customNetUnitPrice: number;
  taxMode: TaxMode;
}

export interface CalculationInput {
  projectName: string;
  description: string;
  quantity: number;
  unitLabel: string;
  materials: MaterialItem[];
  labor: LaborInput;
  machine: MachineInput;
  additionalCosts: AdditionalCostItem[];
  pricing: PricingInput;
}

export type MarginWarningLevel = "none" | "low_margin" | "below_cost";

export interface CostShares {
  material: number;
  labor: number;
  machine: number;
  additional: number;
  profit: number;
}

export interface CalculationResult {
  quantity: number;
  materialPerUnit: number;
  laborExecutionPerUnit: number;
  setupPerUnit: number;
  laborTotalPerUnit: number;
  machinePerUnit: number;
  additionalPerUnit: number;
  unitCost: number;
  materialTotal: number;
  laborExecutionTotal: number;
  setupTotal: number;
  laborTotal: number;
  machineTotal: number;
  additionalTotal: number;
  totalCost: number;
  netUnitPrice: number;
  grossUnitPrice: number;
  netTotal: number;
  taxRate: number;
  taxAmount: number;
  grossTotal: number;
  profitPerUnit: number;
  profitTotal: number;
  actualMarginPercent: number;
  markupPercent: number;
  warningLevel: MarginWarningLevel;
  shares: CostShares;
}

export interface TierPriceRow {
  quantity: number;
  unitCost: number;
  netUnitPrice: number;
  netTotal: number;
  grossTotal: number;
  actualMarginPercent: number;
  profitTotal: number;
  savingsPerUnitPercent: number;
}

export interface CompanyProfile {
  companyName: string;
  contactName: string;
  street: string;
  postalCity: string;
  email: string;
  phone: string;
  website: string;
  taxId: string;
  bankName: string;
  iban: string;
  bic: string;
  footerNote: string;
  logoDataUrl: string | null;
}

export interface CustomerDetails {
  companyOrName: string;
  contactPerson: string;
  street: string;
  postalCity: string;
  email: string;
}

export interface OfferMetadata {
  offerNumber: string;
  offerDate: string; // YYYY-MM-DD
  validityDays: number;
  paymentTerms: string;
  introText: string;
  closingText: string;
  includeCostBreakdownNote: boolean;
}

export interface SavedTemplate {
  id: string;
  name: string;
  category: string;
  updatedAt: string;
  isExample?: boolean;
  input: CalculationInput;
}
