import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/config/site";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | DrinkPure" },
      { name: "description", content: "DrinkPure corporate terms of service placeholder." },
      { property: "og:title", content: "Terms of Service | DrinkPure" },
      { property: "og:description", content: "DrinkPure terms of service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <section className="dp-section bg-background">
      <div className="dp-container max-w-3xl space-y-6">
        <span className="dp-eyebrow">Legal</span>
        <h1 className="dp-h1 text-navy">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">
          Placeholder legal stub — replace with finalized corporate service terms before launch.
        </p>
        <div className="space-y-4 text-sm leading-relaxed text-ink-secondary">
          <h2 className="text-xl font-semibold text-navy">1. Corporate Supply Agreements</h2>
          <p>
            All pricing displayed on {siteConfig.brandName} is indicative. Final corporate billing
            rates, delivery windows, and dispenser maintenance schedules are confirmed in your
            signed service order.
          </p>
          <h2 className="text-xl font-semibold text-navy">2. Returnable Containers & Dispensers</h2>
          <p>
            20L returnable jars, glass crates, and Business Pro dispensers remain the property of{" "}
            {siteConfig.brandName} and are maintained or swapped during scheduled deliveries.
          </p>
          <h2 className="text-xl font-semibold text-navy">3. Questions</h2>
          <p>Direct commercial inquiries to {siteConfig.contact.email}.</p>
        </div>
      </div>
    </section>
  );
}
