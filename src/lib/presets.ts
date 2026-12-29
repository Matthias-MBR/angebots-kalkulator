import type {
  CalculationInput,
  CompanyProfile,
  CustomerDetails,
  OfferMetadata,
  SavedTemplate,
} from "@/types/calculator";
import { generateDefaultOfferNumber, getTodayIsoDate } from "./format";

export const EXAMPLE_TEMPLATE_3D_PRINT: SavedTemplate = {
  id: "example-3d-print",
  name: "Kleinserie 3D-Druck / Einzelfertigung",
  category: "Einzelfertigung & 3D-Druck",
  updatedAt: "2026-01-15T10:00:00.000Z",
  isExample: true,
  input: {
    projectName: "Industrie-Sensorgehäuse PETG-CF (Kleinserie)",
    description:
      "3D-gedrucktes Funktionsgehäuse aus kohlefaserverstärktem PETG inkl. 4× M4 Messing-Gewindeeinsätzen, entgratet und maßgeprüft.",
    quantity: 10,
    unitLabel: "Stk.",
    materials: [
      {
        id: "mat-petg",
        name: "Filament PETG-CF (Schwarz)",
        unitPrice: 42.0,
        quantityPerUnit: 0.14,
        unit: "kg",
        wastePercent: 10,
      },
      {
        id: "mat-inserts",
        name: "Messing-Gewindeeinsätze M4",
        unitPrice: 0.35,
        quantityPerUnit: 4,
        unit: "Stk.",
        wastePercent: 5,
      },
    ],
    labor: {
      duration: 18,
      durationUnit: "minutes",
      hourlyRate: 68,
      setupDuration: 45,
      setupDurationUnit: "minutes",
    },
    machine: {
      runtime: 115,
      runtimeUnit: "minutes",
      hourlyRate: 4.8,
    },
    additionalCosts: [
      {
        id: "add-pack",
        name: "Schutzverpackung & Etikett",
        amount: 1.6,
        scope: "per_unit",
      },
      {
        id: "add-ship",
        name: "Versicherter Paketversand (DHL)",
        amount: 7.9,
        scope: "per_order",
      },
    ],
    pricing: {
      mode: "target_margin",
      targetMarginPercent: 32,
      customNetUnitPrice: 65,
      taxMode: "vat_19",
    },
  },
};

export const EXAMPLE_TEMPLATE_CRAFT: SavedTemplate = {
  id: "example-handwerk-montage",
  name: "Handwerks-Montageauftrag",
  category: "Handwerk & Werkstatt",
  updatedAt: "2026-01-15T10:00:00.000Z",
  isExample: true,
  input: {
    projectName: "Maßgefertigtes Eichenholz-Wandregal inkl. Montage",
    description:
      "Zuschnitt, Kantenbearbeitung, Oberflächenfinish mit Hartwachsöl sowie fachgerechte Wandmontage mit verdeckten Schwerlastträgern vor Ort.",
    quantity: 1,
    unitLabel: "Stk.",
    materials: [
      {
        id: "mat-oak",
        name: "Eiche Massivholz Leimholz 27 mm",
        unitPrice: 94.0,
        quantityPerUnit: 1.4,
        unit: "m²",
        wastePercent: 12,
      },
      {
        id: "mat-brackets",
        name: "Schwerlast-Tablarträger inkl. Dübel",
        unitPrice: 14.5,
        quantityPerUnit: 4,
        unit: "Stk.",
        wastePercent: 0,
      },
      {
        id: "mat-oil",
        name: "Hartwachsöl & Schleifmittel",
        unitPrice: 18.0,
        quantityPerUnit: 1,
        unit: "Pausch.",
        wastePercent: 0,
      },
    ],
    labor: {
      duration: 4.5,
      durationUnit: "hours",
      hourlyRate: 78,
      setupDuration: 30,
      setupDurationUnit: "minutes",
    },
    machine: {
      runtime: 45,
      runtimeUnit: "minutes",
      hourlyRate: 26,
    },
    additionalCosts: [
      {
        id: "add-travel",
        name: "Anfahrtspauschale & Baustellenschutz",
        amount: 45.0,
        scope: "per_order",
      },
    ],
    pricing: {
      mode: "target_margin",
      targetMarginPercent: 28,
      customNetUnitPrice: 950,
      taxMode: "vat_19",
    },
  },
};

export const EXAMPLE_TEMPLATES: SavedTemplate[] = [
  EXAMPLE_TEMPLATE_3D_PRINT,
  EXAMPLE_TEMPLATE_CRAFT,
];

export function createEmptyCalculation(): CalculationInput {
  return {
    projectName: "",
    description: "",
    quantity: 1,
    unitLabel: "Stk.",
    materials: [
      {
        id: "mat-1",
        name: "",
        unitPrice: 0,
        quantityPerUnit: 1,
        unit: "Stk.",
        wastePercent: 0,
      },
    ],
    labor: {
      duration: 60,
      durationUnit: "minutes",
      hourlyRate: 65,
      setupDuration: 0,
      setupDurationUnit: "minutes",
    },
    machine: {
      runtime: 0,
      runtimeUnit: "minutes",
      hourlyRate: 0,
    },
    additionalCosts: [],
    pricing: {
      mode: "target_margin",
      targetMarginPercent: 30,
      customNetUnitPrice: 0,
      taxMode: "vat_19",
    },
  };
}

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "Musterwerkstatt Einzelfertigung",
  contactName: "Max Mustermann",
  street: "Werkstraße 14",
  postalCity: "80331 München",
  email: "info@musterwerkstatt.de",
  phone: "+49 89 1234567",
  website: "www.musterwerkstatt.de",
  taxId: "USt-IdNr.: DE123456789",
  bankName: "Musterbank München",
  iban: "DE89 3704 0044 0532 0130 00",
  bic: "COBADEFFXXX",
  footerNote: "Gerichtsstand: München · Es gelten unsere allgemeinen Geschäftsbedingungen.",
  logoDataUrl: null,
};

export const DEFAULT_CUSTOMER_DETAILS: CustomerDetails = {
  companyOrName: "Beispiel Maschinenbau GmbH",
  contactPerson: "Frau Julia Becker",
  street: "Industrieallee 8",
  postalCity: "70173 Stuttgart",
  email: "einkauf@beispiel-maschinenbau.de",
};

export const STATIC_DEFAULT_OFFER_METADATA: OfferMetadata = {
  offerNumber: "ANG-2026-001",
  offerDate: "2026-01-01",
  validityDays: 14,
  paymentTerms:
    "Zahlbar innerhalb von 14 Tagen nach Rechnungsstellung ohne Abzug.",
  introText:
    "vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes freibleibendes Angebot:",
  closingText:
    "Für Rückfragen oder Anpassungen stehen wir Ihnen jederzeit gerne zur Verfügung. Wir freuen uns auf Ihre Rückmeldung.",
  includeCostBreakdownNote: false,
};

export function createDefaultOfferMetadata(): OfferMetadata {
  return {
    ...STATIC_DEFAULT_OFFER_METADATA,
    offerNumber: generateDefaultOfferNumber(),
    offerDate: getTodayIsoDate(),
  };
}
