import type {
  CalculationInput,
  CompanyProfile,
  CustomerDetails,
  SavedTemplate,
} from "@/types/calculator";
import {
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_CUSTOMER_DETAILS,
  EXAMPLE_TEMPLATE_3D_PRINT,
} from "./presets";

export const FREE_TEMPLATE_LIMIT = 3;

export interface StoredProLicense {
  active: boolean;
  plan: "monthly" | "lifetime";
  email: string;
  verifiedAt: string;
}

export const PRO_LICENSE_STORAGE_KEY = "ak_pro_license_v1";

const STORAGE_KEYS = {
  COMPANY: "ak_company_profile_v1",
  CUSTOMER: "ak_last_customer_v1",
  TEMPLATES: "ak_saved_templates_v1",
  DRAFT: "ak_active_calculation_v1",
  PRO_LICENSE: PRO_LICENSE_STORAGE_KEY,
} as const;

export function mergeProLicense(
  parsed: unknown,
  fallback: StoredProLicense | null
): StoredProLicense | null {
  if (!parsed || typeof parsed !== "object") return fallback;
  const candidate = parsed as Partial<StoredProLicense>;
  if (
    candidate.active === true &&
    (candidate.plan === "monthly" || candidate.plan === "lifetime") &&
    typeof candidate.verifiedAt === "string"
  ) {
    return {
      active: true,
      plan: candidate.plan,
      email: typeof candidate.email === "string" ? candidate.email : "",
      verifiedAt: candidate.verifiedAt,
    };
  }
  return fallback;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadCompanyProfile(): CompanyProfile {
  if (!isBrowser()) return DEFAULT_COMPANY_PROFILE;
  const parsed = safeParse<Partial<CompanyProfile>>(
    window.localStorage.getItem(STORAGE_KEYS.COMPANY),
    {}
  );
  return { ...DEFAULT_COMPANY_PROFILE, ...parsed };
}

export function saveCompanyProfile(profile: CompanyProfile): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCustomerDetails(): CustomerDetails {
  if (!isBrowser()) return DEFAULT_CUSTOMER_DETAILS;
  const parsed = safeParse<Partial<CustomerDetails>>(
    window.localStorage.getItem(STORAGE_KEYS.CUSTOMER),
    {}
  );
  return { ...DEFAULT_CUSTOMER_DETAILS, ...parsed };
}

export function saveCustomerDetails(customer: CustomerDetails): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.CUSTOMER, JSON.stringify(customer));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedTemplates(): SavedTemplate[] {
  if (!isBrowser()) return [];
  const parsed = safeParse<SavedTemplate[]>(
    window.localStorage.getItem(STORAGE_KEYS.TEMPLATES),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveTemplatesList(templates: SavedTemplate[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveDraft(): CalculationInput {
  if (!isBrowser()) return structuredClone(EXAMPLE_TEMPLATE_3D_PRINT.input);
  const parsed = safeParse<CalculationInput | null>(
    window.localStorage.getItem(STORAGE_KEYS.DRAFT),
    null
  );
  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.materials)) {
    return structuredClone(EXAMPLE_TEMPLATE_3D_PRINT.input);
  }
  return parsed;
}

export function saveActiveDraft(input: CalculationInput): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(input));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProLicense(): StoredProLicense | null {
  if (!isBrowser()) return null;
  const parsed = safeParse<unknown>(
    window.localStorage.getItem(STORAGE_KEYS.PRO_LICENSE),
    null
  );
  return mergeProLicense(parsed, null);
}

export function saveProLicense(license: StoredProLicense | null): void {
  if (!isBrowser()) return;
  try {
    if (!license) {
      window.localStorage.removeItem(STORAGE_KEYS.PRO_LICENSE);
    } else {
      window.localStorage.setItem(
        STORAGE_KEYS.PRO_LICENSE,
        JSON.stringify(license)
      );
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}
