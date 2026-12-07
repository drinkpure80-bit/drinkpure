import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PlanCard } from "@/components/plans/PlanCard";
import { Button } from "@/components/ui/DrinkPureUI";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { corporatePlans } from "@/data/plans";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "Corporate Plans | DrinkPure" },
      {
        name: "description",
        content:
          "Compare DrinkPure Business and Business Pro plans with scheduled deliveries, consolidated invoicing, and dispenser servicing.",
      },
      { property: "og:title", content: "Corporate Plans | DrinkPure" },
      {
        property: "og:description",
        content: "Compare Business and Business Pro corporate alkaline water plans.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CorporatePlansPage,
});

function CorporatePlansPage() {
  return (
    <>
      <section className="border-b border-border-subtle bg-background pt-14 pb-12">
        <div className="dp-container max-w-3xl text-center">
          <span className="dp-eyebrow">Corporate Subscriptions</span>
          <h1 className="dp-h1 text-navy">Plans built for offices</h1>
          <p className="mt-3 text-base text-ink-secondary sm:text-lg">
            Two straightforward corporate tiers designed around predictable replenishment and zero
            facility headaches.
          </p>
        </div>
      </section>

      <section className="dp-section dp-section-alt">
        <div className="dp-container">
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
            {corporatePlans.map((plan, idx) => (
              <FadeIn key={plan.id} delay={idx * 0.08} className="h-full">
                <PlanCard plan={plan} />
              </FadeIn>
            ))}
          </div>

          <div className="mx-auto mt-14 max-w-4xl rounded-[18px] border border-border-subtle bg-card px-7 py-8 text-center shadow-[var(--shadow-dp-sm)] sm:flex sm:items-center sm:justify-between sm:text-left">
            <div>
              <h2 className="text-xl font-semibold text-navy">Need something custom?</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Multi-location offices, custom bottling runs, or dedicated pantry
                equipment—let&apos;s tailor a plan.
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              size="md"
              className="mt-4 shrink-0 rounded-full sm:mt-0"
            >
              <Link to="/contact">
                Talk to corporate sales
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
