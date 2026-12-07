export type ProductSlug = "20l-jar" | "1l-bottle" | "500ml-bottle" | "glass-bottle";

export type PlanId = "business" | "pro";

export type DeliveryFrequency = "weekly" | "bi-weekly" | "monthly";

export interface ProductSpecItem {
  label: string;
  value: string;
  tooltip: string;
}

export interface PricingTier {
  quantity: string;
  unitPrice: number;
  note: string;
}

export interface Product {
  slug: ProductSlug;
  name: string;
  shortName: string;
  sizeLabel: string;
  packSize: string;
  phLevel: string;
  tdsLevel: string;
  packaging: string;
  bestFor: string;
  oneLineBenefit: string;
  pitch: string;
  image: string;
  imageAlt: string;
  specs: ProductSpecItem[];
  benefits: string[];
  useCases: string[];
  pricingUnit: "jar" | "case" | "crate";
  pricingTiers: PricingTier[];
}

export interface PlanFeature {
  label: string;
  detail?: string;
  included: boolean;
}

export interface CorporatePlan {
  id: PlanId;
  name: string;
  tagline: string;
  priceLabel: string;
  priceUnit: string;
  popular?: boolean;
  features: PlanFeature[];
}

export interface CompanyPartner {
  id: string;
  name: string;
  sector: string;
  monogram: string;
}

export interface SupplierComparisonRow {
  id: string;
  benefit: string;
  otherSuppliers: string;
  drinkPure: string;
  otherPositive: boolean;
}

export interface SavingsResult {
  state: "empty" | "invalid" | "negative" | "positive";
  yourCost: number;
  ourCost: number;
  saving: number;
  savingPct: number;
  errors: {
    jarsPerDay?: string;
    currentCostPerJar?: string;
    workingDays?: string;
  };
}
