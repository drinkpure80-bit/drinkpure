import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const startingTier = product.pricingTiers.at(-1);

  return (
    <article>
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="home-product-card group"
      >
        <div className="dp-product-stage home-product-image">
          <img
            src={product.image}
            alt=""
            width={1024}
            height={1536}
            loading="lazy"
            decoding="async"
          />
          <span className="home-product-pack">{product.sizeLabel}</span>
          <span className="home-link-arrow home-product-arrow">
            <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </div>
        <div className="home-product-caption">
          <h3 className="text-base font-semibold text-navy sm:text-xl">{product.shortName}</h3>
          {startingTier && (
            <span className="home-product-price">
              Volume rate from {formatCurrency(startingTier.unitPrice)}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm leading-snug text-ink-secondary">{product.bestFor}</p>
      </Link>
    </article>
  );
}
