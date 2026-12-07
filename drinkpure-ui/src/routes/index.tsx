import { createFileRoute } from "@tanstack/react-router";
import {
  HeroSection,
  ProductStripSection,
  WhyChooseUsSection,
} from "@/components/home/HomeSectionsTop";
import {
  AppSection,
  HowItWorksSection,
  PlansPreviewSection,
  SavingsCalloutSection,
  StatsAndFinalCtaSection,
} from "@/components/home/HomeSectionsBottom";
import { TrustedBySection } from "@/components/home/TrustedBySection";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        name: "description",
        content:
          "Certified 8.5+ pH alkaline water in 20L dispenser jars, 1L & 500ml bottles, and 330ml boardroom glass—delivered on schedule to corporate workplaces.",
      },
      { property: "og:title", content: "DrinkPure | Premium Alkaline Water for Corporate Offices" },
      {
        property: "og:description",
        content: "Certified 8.5+ pH alkaline water delivered on schedule to modern workplaces.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <div className="home-page">
      <HeroSection />
      <TrustedBySection />
      <AppSection />
      <ProductStripSection />
      <SavingsCalloutSection />
      <PlansPreviewSection />
      <HowItWorksSection />
      <WhyChooseUsSection />
      <StatsAndFinalCtaSection />
    </div>
  );
}
