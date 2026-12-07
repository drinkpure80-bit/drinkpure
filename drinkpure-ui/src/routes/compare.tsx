import { createFileRoute } from "@tanstack/react-router";
import { BenefitsTable } from "@/components/compare/BenefitsTable";
import { SavingsCalculator } from "@/components/compare/SavingsCalculator";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare & Savings Calculator | DrinkPure" },
      {
        name: "description",
        content:
          "Calculate your monthly and annual office water savings and compare DrinkPure against ordinary corporate water suppliers.",
      },
      { property: "og:title", content: "Compare & Savings Calculator | DrinkPure" },
      {
        property: "og:description",
        content: "Calculate your monthly and yearly corporate hydration savings with DrinkPure.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  return (
    <div className="compare-page">
      <section className="compare-workspace" aria-labelledby="compare-title">
        <div className="dp-container">
          <div className="compare-intro">
            <h1 id="compare-title">Compare office water costs</h1>
            <p>
              See how much you could save on 20L jars with DrinkPure. Adjust the example to match
              your office and compare monthly or yearly costs.
            </p>
          </div>
          <SavingsCalculator />
        </div>
      </section>

      <section className="compare-benefits" aria-labelledby="compare-benefits-title">
        <div className="dp-container">
          <div className="compare-benefits-heading">
            <h2 id="compare-benefits-title" className="dp-h2">
              Compare what’s included
            </h2>
            <p className="mt-2 text-ink-secondary">
              See how delivery, water quality, and office services compare.
            </p>
          </div>
          <BenefitsTable />
        </div>
      </section>
    </div>
  );
}
