import {
  Award,
  BadgeCheck,
  Droplets,
  Filter,
  FlaskConical,
  Layers,
  ReceiptText,
  Sun,
  Truck,
  Wind,
  type LucideIcon,
} from "lucide-react";

export interface PurificationStage {
  /** 1-based position in the purification line. */
  id: number;
  /** Short plain-language label of what this stage handles. */
  chip: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

/**
 * The seven purification stages behind every DrinkPure jar and bottle.
 * Order matters: this is the physical sequence water travels through.
 */
export const purificationStages: PurificationStage[] = [
  {
    id: 1,
    chip: "Sand & rust",
    title: "Sediment Filtration",
    description: "Traps sand, dirt and rust before anything else.",
    icon: Filter,
  },
  {
    id: 2,
    chip: "Taste & odour",
    title: "Activated Carbon",
    description: "Carbon removes chlorine, taste and odour.",
    icon: Layers,
  },
  {
    id: 3,
    chip: "Dissolved solids",
    title: "Reverse Osmosis",
    description: "A fine membrane leaves dissolved solids behind.",
    icon: Droplets,
  },
  {
    id: 4,
    chip: "Microbes",
    title: "UV Sterilization",
    description: "UV light inactivates bacteria and viruses.",
    icon: Sun,
  },
  {
    id: 5,
    chip: "Freshness",
    title: "Ozonation",
    description: "Ozone keeps jars safe from fill to delivery.",
    icon: Wind,
  },
  {
    id: 6,
    chip: "Minerals & pH",
    title: "Alkaline Remineralization",
    description: "Calcium and magnesium restore a steady 8.5–9.0 pH.",
    icon: FlaskConical,
  },
  {
    id: 7,
    chip: "Proof",
    title: "Lab Testing & QR Sealing",
    description: "Every batch is pH-tested and QR-sealed.",
    icon: BadgeCheck,
  },
];

/** Supporting office benefits shown under the stage grid. */
export const officeBenefits = [
  {
    label: "Consistent 8.5+ pH",
    detail: "Stable alkalinity from bottling to the final pour.",
    icon: Droplets,
  },
  {
    label: "99% on-time delivery",
    detail: "Fixed weekly, fortnightly or monthly slots.",
    icon: Truck,
  },
  {
    label: "GST-ready invoices",
    detail: "Download monthly billing statements in one tap.",
    icon: ReceiptText,
  },
  {
    label: "Custom branding",
    detail: "Co-branded glass and PET for boardrooms.",
    icon: Award,
  },
] as const;
