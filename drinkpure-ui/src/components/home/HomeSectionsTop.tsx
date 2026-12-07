import { Link } from "@tanstack/react-router";
import { ArrowRight, Droplets, ShieldCheck } from "lucide-react";
import heroBottlesImg from "@/assets/hero-bottles.png";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/DrinkPureUI";
import { siteConfig } from "@/config/site";
import { getProductBySlug, products } from "@/data/products";
import { officeBenefits, purificationStages } from "@/data/purification";
import { formatCurrency } from "@/lib/formatCurrency";

const featuredJar = getProductBySlug("20l-jar");

export function HeroSection() {
  return (
    <section className="home-hero dp-container" aria-labelledby="home-title">
      <div className="home-hero-copy">
        <p className="home-hero-eyebrow text-sm font-medium text-primary">
          Corporate water delivery
        </p>
        <h1 id="home-title" className="home-hero-title">
          Better water for <span>every workplace.</span>
        </h1>
        <p className="max-w-md text-base leading-relaxed text-ink-secondary sm:text-lg">
          Premium alkaline water for your team, delivered on schedule. Stock your dispensers, desks,
          meeting rooms, and boardrooms with DrinkPure.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button asChild size="md" className="rounded-full">
            <Link to="/contact">
              Request a Corporate Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="md" className="rounded-full">
            <Link to="/compare">Compare Your Savings</Link>
          </Button>
        </div>
        <p className="text-sm text-ink-secondary">
          Free sample delivery · Response within 2 business hours
        </p>

        {featuredJar && (
          <Link
            to="/products/$slug"
            params={{ slug: featuredJar.slug }}
            className="home-featured-jar group"
          >
            <img
              src={featuredJar.image}
              alt=""
              width={1024}
              height={1536}
              className="size-14 rounded-xl object-contain mix-blend-multiply"
            />
            <div className="min-w-0">
              <p className="font-semibold text-navy">{featuredJar.shortName}</p>
              <p className="text-sm text-ink-secondary">
                {formatCurrency(siteConfig.ourPricePerJar)} per jar at standard volume
              </p>
            </div>
            <span className="home-link-arrow ml-auto">
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        )}
      </div>

      <div className="home-hero-stage">
        <img
          src={heroBottlesImg}
          alt="DrinkPure’s 20L dispenser jar, 1L desk bottle, 500mL meeting bottle, and 330mL glass bottle"
          width={1536}
          height={1024}
          fetchPriority="high"
          className="home-hero-image"
        />
        <span className="home-hero-ph">
          <Droplets className="size-4 text-primary" aria-hidden="true" />
          Certified 8.5–9.0 pH
        </span>
        <Link to="/products" className="home-hero-caption">
          Explore the range
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function ProductStripSection() {
  return (
    <section className="home-section" aria-labelledby="home-products-title">
      <div className="dp-container">
        <div className="home-section-heading">
          <div>
            <h2 id="home-products-title" className="home-display-heading">
              Explore our water range
            </h2>
            <p className="mt-2 text-sm text-ink-secondary sm:text-base">
              Four formats for the way your office works.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link to="/products">
              View all products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="home-product-grid">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUsSection() {
  return (
    <section
      className="home-section home-section-rule home-purification"
      aria-labelledby="home-quality-title"
    >
      <div className="dp-container">
        <div className="home-section-heading">
          <div>
            <h2 id="home-quality-title" className="home-display-heading">
              Seven stages of purification
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
              Follow the water from its first filter to the batch test and seal.
            </p>
          </div>
        </div>

        <div className="home-purification-layout">
          <ol className="home-purification-stages" aria-label="Purification steps in order">
            {purificationStages.map(({ id, title, description, icon: Icon }) => (
              <li key={id} className="home-purification-step">
                <span className="home-purification-number" aria-hidden="true">
                  {id}
                </span>
                <div>
                  <h3 className="home-purification-step-title">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{description}</p>
                </div>
                <Icon className="home-purification-step-icon" aria-hidden="true" />
              </li>
            ))}
          </ol>

          <div className="home-purification-support">
            <div className="home-purification-proof">
              <span className="home-purification-proof-icon" aria-hidden="true">
                <ShieldCheck className="size-6" />
              </span>
              <h3 className="text-2xl text-primary-foreground sm:text-3xl">Every jar, traceable</h3>
              <p className="text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
                Sensors record all seven stages, so each jar can be traced back to its lab report.
              </p>
              <Button asChild variant="onDark" size="sm" className="w-fit rounded-full">
                <Link to="/about">
                  How we work
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <ul className="home-purification-benefits" aria-label="Benefits for your office">
              {officeBenefits.map(({ label, detail, icon: Icon }) => (
                <li key={label} className="home-purification-benefit">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-navy">{label}</p>
                    <p className="mt-0.5 text-sm leading-snug text-ink-secondary">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
