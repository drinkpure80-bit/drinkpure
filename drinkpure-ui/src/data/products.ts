import jar20lImg from "@/assets/product-20l-jar.png";
import bottle1lImg from "@/assets/product-1l-bottle.png";
import bottle500mlImg from "@/assets/product-500ml-bottle.png";
import glassBottleImg from "@/assets/product-glass-bottle.png";
import type { Product, ProductSlug } from "@/types";

export const products: Product[] = [
  {
    slug: "20l-jar",
    name: "Pure Alkaline Jar",
    shortName: "20L Dispenser Jar",
    sizeLabel: "20L Jar",
    packSize: "20L returnable polycarbonate jar",
    phLevel: "8.5 – 9.0 pH",
    tdsLevel: "80 – 120 mg/L",
    packaging: "Food-grade BPA-free sealed jar",
    bestFor: "Office dispensers & pantries",
    oneLineBenefit: "Balanced 8.5+ pH hydration built for high-volume office dispensers.",
    pitch:
      "Engineered for daily workplace consumption, our 20L returnable jars deliver crisp, mineral-enriched alkaline water with tamper-evident seals and scheduled doorstep replenishment.",
    image: jar20lImg,
    imageAlt: "DrinkPure 20L Pure Alkaline Jar for corporate dispensers",
    specs: [
      {
        label: "Volume",
        value: "20 Liters",
        tooltip: "Standard dispenser-compatible capacity serving roughly 80 glasses per jar.",
      },
      {
        label: "Alkaline pH",
        value: "8.5 – 9.0",
        tooltip: "Naturally ionized and buffered for steady alkalinity from fill to last pour.",
      },
      {
        label: "TDS",
        value: "80 – 120 ppm",
        tooltip: "Total Dissolved Solids balanced with essential calcium and magnesium minerals.",
      },
      {
        label: "Packaging",
        value: "Sealed BPA-Free Jar",
        tooltip: "Sanitized in an automated 7-stage wash cycle and sealed with batch QR tracking.",
      },
    ],
    benefits: [
      "Lowest cost per liter for teams of 15 to 1,000+ employees",
      "Automated 7-stage jar sanitization with tamper-evident neck seals",
      "Zero single-use plastic waste through closed-loop jar return",
      "Batch lab test certificate available inside the DrinkPure app",
    ],
    useCases: [
      "Main office pantries and breakrooms",
      "Floor-level hot and cold water dispensers",
      "Co-working spaces and multi-floor campuses",
      "Design studios, clinics, and fitness lounges",
    ],
    pricingUnit: "jar",
    pricingTiers: [
      { quantity: "25 – 99 jars / month", unitPrice: 65, note: "Standard Business rate" },
      { quantity: "100 – 299 jars / month", unitPrice: 60, note: "Base listed rate" },
      { quantity: "300+ jars / month", unitPrice: 54, note: "Business Pro volume rate" },
    ],
  },
  {
    slug: "1l-bottle",
    name: "Pure Alkaline Bottle (1L)",
    shortName: "1L Desk Bottle",
    sizeLabel: "1L · Case of 12",
    packSize: "1L bottle, case of 12",
    phLevel: "8.5 – 9.0 pH",
    tdsLevel: "80 – 120 mg/L",
    packaging: "100% recyclable PET case",
    bestFor: "Desks and office pantries",
    oneLineBenefit: "All-day personal desk hydration packaged in neat cases of twelve.",
    pitch:
      "Cleanly proportioned for workstations and training rooms, the 1L Pure Alkaline Bottle keeps teams hydrated through deep work sessions without constant trips to the pantry.",
    image: bottle1lImg,
    imageAlt: "DrinkPure 1L Pure Alkaline Bottle for office desks",
    specs: [
      {
        label: "Volume",
        value: "1L (Case of 12)",
        tooltip:
          "Each shrink-free tray holds 12 individual 1-liter bottles for tidy pantry stacking.",
      },
      {
        label: "Alkaline pH",
        value: "8.5 – 9.0",
        tooltip:
          "Consistent alkaline pH verified at bottling and stability-tested over shelf life.",
      },
      {
        label: "TDS",
        value: "80 – 120 ppm",
        tooltip: "Crisp mineral profile with electrolytes for smooth everyday taste.",
      },
      {
        label: "Packaging",
        value: "Recyclable PET",
        tooltip: "Food-grade recyclable bottle with optional custom corporate sleeve branding.",
      },
    ],
    benefits: [
      "Ideal individual volume for a full 8-hour workday",
      "Optional custom corporate label printing on recurring orders",
      "Stackable cartons engineered for clean pantry storage",
      "Consistent mineral profile identical to our 20L office jars",
    ],
    useCases: [
      "Individual employee desks and hot-desking zones",
      "Full-day workshops and onboarding cohorts",
      "Executive travel kits and field teams",
      "Office refrigerators and grab-and-go stations",
    ],
    pricingUnit: "case",
    pricingTiers: [
      { quantity: "10 – 49 cases / month", unitPrice: 360, note: "₹30 per bottle" },
      { quantity: "50 – 149 cases / month", unitPrice: 324, note: "₹27 per bottle" },
      { quantity: "150+ cases / month", unitPrice: 288, note: "₹24 per bottle" },
    ],
  },
  {
    slug: "500ml-bottle",
    name: "Pure Alkaline Bottle (500ml)",
    shortName: "500ml Meeting Bottle",
    sizeLabel: "500ml · Case of 24",
    packSize: "500ml bottle, case of 24",
    phLevel: "8.5 – 9.0 pH",
    tdsLevel: "80 – 120 mg/L",
    packaging: "100% recyclable PET case",
    bestFor: "Meetings and visitors",
    oneLineBenefit: "Zero-waste single-session size tailored for client meetings and events.",
    pitch:
      "Compact, refined, and easy to serve, our 500ml Pure Alkaline Bottle eliminates half-finished bottles after meetings while giving visitors a crisp first impression.",
    image: bottle500mlImg,
    imageAlt: "DrinkPure 500ml Pure Alkaline Bottle for meetings and visitors",
    specs: [
      {
        label: "Volume",
        value: "500ml (Case of 24)",
        tooltip:
          "Compact 24-bottle corporate case suited for conference rooms and reception desks.",
      },
      {
        label: "Alkaline pH",
        value: "8.5 – 9.0",
        tooltip: "Smooth alkaline balance with zero bitter aftertaste.",
      },
      {
        label: "TDS",
        value: "80 – 120 ppm",
        tooltip: "Lightly mineralized for refreshing taste chilled or at room temperature.",
      },
      {
        label: "Packaging",
        value: "Recyclable PET",
        tooltip: "Lightweight ergonomic silhouette with custom label branding option.",
      },
    ],
    benefits: [
      "Right-sized for 60-minute meetings with minimal leftover water",
      "Fast chilling for conference room credenzas and reception lounges",
      "Custom co-branding available for corporate summits and client visits",
      "Delivered on your regular schedule alongside 20L jars",
    ],
    useCases: [
      "Conference rooms and interview panels",
      "Front-desk visitor and candidate hospitality",
      "Town halls, offsites, and client briefings",
      "Corporate training rooms and seminars",
    ],
    pricingUnit: "case",
    pricingTiers: [
      { quantity: "10 – 49 cases / month", unitPrice: 432, note: "₹18 per bottle" },
      { quantity: "50 – 149 cases / month", unitPrice: 384, note: "₹16 per bottle" },
      { quantity: "150+ cases / month", unitPrice: 336, note: "₹14 per bottle" },
    ],
  },
  {
    slug: "glass-bottle",
    name: "Pure Alkaline Glass Bottle",
    shortName: "330ml Glass Bottle",
    sizeLabel: "330ml · Premium Glass",
    packSize: "330ml glass bottle, crate of 24",
    phLevel: "8.5 – 9.0 pH",
    tdsLevel: "90 – 130 mg/L",
    packaging: "Returnable flint glass · optional branding",
    bestFor: "Boardrooms & client hospitality",
    oneLineBenefit: "Plastic-free executive glass crafted for boardrooms and client hosting.",
    pitch:
      "Designed for leadership tables and client hospitality, our 330ml Pure Alkaline Glass Bottle combines pure inert taste with returnable sustainability and optional bespoke embossing.",
    image: glassBottleImg,
    imageAlt: "DrinkPure 330ml Pure Alkaline Glass Bottle for boardrooms",
    specs: [
      {
        label: "Volume",
        value: "330ml (Crate of 24)",
        tooltip: "Table-ready executive serving size supplied in protective returnable crates.",
      },
      {
        label: "Alkaline pH",
        value: "8.5 – 9.0",
        tooltip: "Preserved inside non-reactive flint glass for untouched crispness.",
      },
      {
        label: "TDS",
        value: "90 – 130 ppm",
        tooltip: "Fine-tuned mineral balance for executive dining and boardroom service.",
      },
      {
        label: "Packaging",
        value: "Premium Glass",
        tooltip: "Zero plastic contact with optional custom company logo label or neck tag.",
      },
    ],
    benefits: [
      "100% plastic-free presentation aligned with corporate ESG goals",
      "Pure, crisp flavor preserved by inert flint glass",
      "Optional bespoke corporate branding for executive hospitality",
      "Closed-loop crate pickup and sanitization on every delivery",
    ],
    useCases: [
      "Boardrooms and C-suite meetings",
      "Investor briefings and client hospitality suites",
      "Partner dinners and executive dining rooms",
      "ESG-conscious offices replacing single-use plastic",
    ],
    pricingUnit: "crate",
    pricingTiers: [
      { quantity: "5 – 24 crates / month", unitPrice: 1080, note: "₹45 per bottle" },
      { quantity: "25 – 74 crates / month", unitPrice: 960, note: "₹40 per bottle" },
      { quantity: "75+ crates / month", unitPrice: 840, note: "₹35 per bottle" },
    ],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function isValidProductSlug(slug: string): slug is ProductSlug {
  return products.some((p) => p.slug === slug);
}
