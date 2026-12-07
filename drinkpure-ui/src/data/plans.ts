import type { CorporatePlan } from "@/types";

export const corporatePlans: CorporatePlan[] = [
  {
    id: "business",
    name: "Business",
    tagline: "Dependable alkaline water supply for growing offices and teams.",
    priceLabel: "₹60",
    priceUnit: "per 20L jar · standard volume",
    features: [
      { label: "Scheduled deliveries", included: true },
      { label: "Standard monthly quantity", included: true },
      { label: "Dedicated account manager", included: true },
      { label: "Consolidated monthly invoicing", included: true },
      { label: "Custom branding", detail: "Optional add-on", included: true },
      { label: "Water dispenser included", included: false },
      { label: "Dispenser maintenance & servicing", included: false },
      { label: "Priority delivery slots", included: false },
      { label: "Premium 24h support", included: false },
    ],
  },
  {
    id: "pro",
    name: "Business Pro",
    tagline: "End-to-end hydration with dispensers, servicing, and priority logistics.",
    priceLabel: "₹54",
    priceUnit: "per 20L jar · higher volume",
    popular: true,
    features: [
      { label: "Scheduled deliveries", included: true },
      { label: "Higher monthly quantity", included: true },
      { label: "Dedicated account manager", included: true },
      { label: "Consolidated monthly invoicing", included: true },
      { label: "Custom branding", detail: "Optional add-on", included: true },
      { label: "Water dispenser included", included: true },
      { label: "Dispenser maintenance", detail: "Regular servicing", included: true },
      { label: "Priority delivery slots", included: true },
      { label: "Premium 24h support", included: true },
    ],
  },
];
