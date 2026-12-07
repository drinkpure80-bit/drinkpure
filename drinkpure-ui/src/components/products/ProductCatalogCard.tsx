import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/DrinkPureUI";
import { formatCurrency } from "@/lib/formatCurrency";
import type { Product } from "@/types";

export function ProductCatalogCard({ product }: { product: Product }) {
  const volumeTier = product.pricingTiers.at(-1);

  return (
    <article className="catalog-card">
      <div className="catalog-card-visual">
        <img
          src={product.image}
          alt={product.imageAlt}
          width={1024}
          height={1536}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="catalog-card-content">
        <div>
          <h2 className="catalog-card-title">{product.shortName}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {product.oneLineBenefit}
          </p>
        </div>
        <dl className="catalog-card-specs">
          <div>
            <dt>Best for</dt>
            <dd>{product.bestFor}</dd>
          </div>
          <div>
            <dt>Pack size</dt>
            <dd>{product.packSize}</dd>
          </div>
        </dl>

        <div className="catalog-card-actions">
          {volumeTier && (
            <div>
              <p className="text-sm text-ink-secondary">
                From{" "}
                <strong className="text-lg text-navy">
                  {formatCurrency(volumeTier.unitPrice)}
                </strong>{" "}
                per {product.pricingUnit}
              </p>
              <p className="text-xs text-ink-secondary">{volumeTier.quantity}</p>
            </div>
          )}
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link
              to="/products/$slug"
              params={{ slug: product.slug }}
              aria-label={`View details for the ${product.shortName}`}
            >
              View details
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
