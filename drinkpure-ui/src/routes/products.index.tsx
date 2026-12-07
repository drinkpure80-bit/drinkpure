import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import productLineup from "@/assets/hero-bottles.png";
import { ProductCatalogCard } from "@/components/products/ProductCatalogCard";
import { Button } from "@/components/ui/DrinkPureUI";
import { products } from "@/data/products";
import type { Product } from "@/types";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "Our Products | DrinkPure" },
      {
        name: "description",
        content:
          "Compare DrinkPure's four corporate alkaline water formats: 20L dispenser jar, 1L bottle, 500ml meeting bottle, and 330ml boardroom glass.",
      },
      { property: "og:title", content: "Our Products | DrinkPure" },
      {
        property: "og:description",
        content: "Compare DrinkPure's four corporate alkaline water formats.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductsOverviewPage,
});

const specRows = [
  { label: "Size and pack", read: (product: Product) => product.packSize },
  { label: "Best for", read: (product: Product) => product.bestFor },
  { label: "Alkaline pH", read: (product: Product) => product.phLevel },
  { label: "Total dissolved solids (TDS)", read: (product: Product) => product.tdsLevel },
  { label: "Packaging", read: (product: Product) => product.packaging },
];

function ProductsOverviewPage() {
  return (
    <div className="product-catalog">
      <section className="catalog-intro" aria-labelledby="catalog-title">
        <div className="dp-container catalog-intro-layout">
          <div className="catalog-intro-content">
            <h1 id="catalog-title" className="catalog-title">
              Our water range
            </h1>
            <p className="catalog-intro-description">
              Stock the pantry, set up a meeting, or welcome guests in the boardroom. Every format
              delivers the same certified 8.5–9.0 pH alkaline water.
            </p>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <a href="#product-comparison">
                Compare the four formats
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
          <div className="catalog-intro-visual">
            <img
              src={productLineup}
              alt="DrinkPure lineup of dispenser jar, desk bottle, meeting bottle, and glass bottle"
              width={1536}
              height={1024}
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      <div className="dp-container catalog-section">
        <div className="catalog-grid">
          {products.map((product) => (
            <ProductCatalogCard key={product.slug} product={product} />
          ))}
        </div>
      </div>

      <section
        id="product-comparison"
        className="catalog-section catalog-comparison"
        aria-labelledby="product-comparison-title"
      >
        <div className="dp-container">
          <h2 id="product-comparison-title" className="dp-h2">
            Compare the details
          </h2>
          <p className="mt-2 mb-5 text-ink-secondary">
            See how pack sizes, packaging, and water specifications compare.
          </p>
          <p className="catalog-scroll-hint">Scroll across to compare all four products.</p>
          <div
            className="catalog-specs-window"
            role="region"
            aria-labelledby="product-comparison-title"
            tabIndex={0}
          >
            <table className="catalog-specs">
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  {products.map((product) => (
                    <th key={product.slug} scope="col">
                      <Link to="/products/$slug" params={{ slug: product.slug }}>
                        {product.shortName}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {products.map((product) => (
                      <td key={product.slug}>{row.read(product)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="catalog-section" aria-labelledby="catalog-quote-title">
        <div className="dp-container">
          <div className="catalog-quote">
            <div>
              <h2 id="catalog-quote-title" className="text-2xl font-semibold text-navy sm:text-3xl">
                Need a mix for your office?
              </h2>
              <p className="mt-2 text-sm text-ink-secondary sm:text-base">
                Tell us your team size and delivery schedule. We’ll help you choose the right
                combination of jars and bottles.
              </p>
            </div>
            <Button asChild size="md" className="w-fit rounded-full">
              <Link to="/contact">
                Request a Corporate Quote
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
