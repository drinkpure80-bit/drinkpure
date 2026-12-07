import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Droplets,
  FlaskConical,
  GlassWater,
  Package,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/DrinkPureUI";
import { getProductBySlug } from "@/data/products";
import { formatCurrency } from "@/lib/formatCurrency";
import type { ProductSpecItem } from "@/types";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getProductBySlug(params.slug);
    if (!product) {
      throw notFound();
    }
    return { product };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.product
      ? `${loaderData.product.name} | DrinkPure`
      : "Product Unavailable | DrinkPure";
    const description =
      loaderData?.product?.pitch ?? "Explore DrinkPure corporate alkaline water products.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductDetailPage,
});

const specIcons: Record<string, LucideIcon> = {
  Volume: GlassWater,
  "Alkaline pH": Droplets,
  TDS: FlaskConical,
  Packaging: Package,
};

function ProductFactCard({ label, value }: ProductSpecItem) {
  const Icon = specIcons[label];

  return (
    <div className="product-detail-card product-detail-fact">
      {Icon && (
        <span className="product-detail-card-icon" aria-hidden="true">
          <Icon className="size-4" />
        </span>
      )}
      <dl>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </dl>
    </div>
  );
}

function ProductDetailPage() {
  const { product } = Route.useLoaderData();
  const volumeTier = product.pricingTiers.at(-1);
  const [volume, alkalinity, ...remainingSpecs] = product.specs;

  return (
    <>
      <section className="product-detail" aria-labelledby="product-detail-title">
        <div className="dp-container">
          <Link to="/products" className="product-detail-back">
            <ArrowLeft className="size-4" aria-hidden="true" />
            All products
          </Link>

          <div className="product-detail-stage">
            <div className="product-detail-summary">
              <p className="product-detail-use">{product.bestFor}</p>
              <h1 id="product-detail-title" className="product-detail-title">
                {product.shortName}
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
                {product.oneLineBenefit}
              </p>
            </div>
            <div className="product-detail-visual">
              <img
                src={product.image}
                alt={product.imageAlt}
                width={1024}
                height={1536}
                fetchPriority="high"
              />
            </div>

            <div className="product-detail-actions">
              {volumeTier && (
                <div>
                  <p className="product-detail-rate">
                    From <strong>{formatCurrency(volumeTier.unitPrice)}</strong> per{" "}
                    {product.pricingUnit}
                  </p>
                  <p className="text-sm text-ink-secondary">{volumeTier.quantity}</p>
                </div>
              )}
              <Button asChild size="md" className="w-fit rounded-full">
                <Link to="/contact" search={{ product: product.slug }}>
                  Request a Quote
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div className="product-detail-card-group product-detail-card-group-left">
              {volume && <ProductFactCard {...volume} />}
              {alkalinity && <ProductFactCard {...alkalinity} />}
            </div>

            <div className="product-detail-card-group product-detail-card-group-right">
              {remainingSpecs.map((spec) => (
                <ProductFactCard key={spec.label} {...spec} />
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="product-information" aria-labelledby="product-information-title">
        <div className="dp-container">
          <div className="product-information-layout">
            <div>
              <h2 id="product-information-title" className="dp-h2">
                Product details
              </h2>
              <p className="product-information-description">{product.pitch}</p>

              <div className="product-information-lists">
                <div>
                  <h3>Ideal use cases</h3>
                  <ul>
                    {product.useCases.map((useCase) => (
                      <li key={useCase}>{useCase}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>Key benefits</h3>
                  <ul>
                    {product.benefits.map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="product-information-pricing">
              <h3>Volume pricing</h3>
              <table>
                <caption className="sr-only">
                  Monthly volume pricing for {product.shortName}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Monthly volume</th>
                    <th scope="col">Price per {product.pricingUnit}</th>
                  </tr>
                </thead>
                <tbody>
                  {product.pricingTiers.map((tier) => (
                    <tr key={tier.quantity}>
                      <th scope="row">
                        {tier.quantity}
                        <span>{tier.note}</span>
                      </th>
                      <td>{formatCurrency(tier.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm text-ink-secondary">
                Final quotes reflect delivery frequency and plan selection.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
