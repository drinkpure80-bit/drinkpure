import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/config/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | DrinkPure" },
      { name: "description", content: "DrinkPure corporate website privacy policy placeholder." },
      { property: "og:title", content: "Privacy Policy | DrinkPure" },
      { property: "og:description", content: "DrinkPure privacy policy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <section className="dp-section bg-background">
      <div className="dp-container max-w-3xl space-y-6">
        <span className="dp-eyebrow">Legal</span>
        <h1 className="dp-h1 text-navy">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">
          Placeholder legal stub — replace with counsel-approved policy copy before launch.
        </p>
        <div className="space-y-4 text-sm leading-relaxed text-ink-secondary">
          <h2 className="text-xl font-semibold text-navy">1. Information We Collect</h2>
          <p>
            When you submit a corporate quote request to {siteConfig.brandName}, we collect your
            business contact name, company name, work email, optional phone number, and workplace
            hydration requirements.
          </p>
          <h2 className="text-xl font-semibold text-navy">2. How We Use Information</h2>
          <p>
            Contact information is used exclusively to prepare corporate pricing quotes, coordinate
            sample deliveries, and manage ongoing office supply agreements.
          </p>
          <h2 className="text-xl font-semibold text-navy">3. Data Contact</h2>
          <p>For privacy inquiries or deletion requests, email {siteConfig.contact.email}.</p>
        </div>
      </div>
    </section>
  );
}
