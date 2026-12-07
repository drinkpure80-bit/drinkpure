import type { SupplierComparisonRow } from "@/types";

export const supplierComparisonRows: SupplierComparisonRow[] = [
  {
    id: "ph",
    benefit: "Consistent alkaline pH",
    otherSuppliers: "Varies batch to batch",
    drinkPure: "Certified 8.5+ pH every batch",
    otherPositive: false,
  },
  {
    id: "delivery",
    benefit: "Reliable scheduled delivery",
    otherSuppliers: "Inconsistent arrival windows",
    drinkPure: "99% on-time fixed slots",
    otherPositive: false,
  },
  {
    id: "dispenser",
    benefit: "Dispenser & maintenance",
    otherSuppliers: "Extra cost and third-party servicing",
    drinkPure: "Included in Business Pro",
    otherPositive: false,
  },
  {
    id: "branding",
    benefit: "Custom bottle branding",
    otherSuppliers: "Rarely available",
    drinkPure: "Available on glass & PET lines",
    otherPositive: false,
  },
  {
    id: "app",
    benefit: "App & delivery tracking",
    otherSuppliers: "Phone calls and paper slips",
    drinkPure: "Live tracking & one-tap reorder",
    otherPositive: false,
  },
  {
    id: "invoicing",
    benefit: "Monthly corporate invoicing",
    otherSuppliers: "Limited manual billing",
    drinkPure: "Automated GST-ready statements",
    otherPositive: false,
  },
];
