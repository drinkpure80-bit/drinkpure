import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Package,
  RefreshCw,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/DrinkPureUI";
import { CountUpNumber, FadeIn } from "@/components/ui/MotionPrimitives";
import { corporatePlans } from "@/data/plans";

const steps = [
  {
    num: "01",
    title: "Choose your products",
    description:
      "Select 20L jars, desk bottles, meeting packs, or boardroom glass tailored to your headcount.",
    icon: Package,
  },
  {
    num: "02",
    title: "Schedule deliveries",
    description:
      "Pick weekly, bi-weekly, or monthly slots—adjust volumes anytime from the DrinkPure app.",
    icon: CalendarCheck,
  },
  {
    num: "03",
    title: "We deliver to your office",
    description:
      "Our fleet drops sealed stock directly to your pantry and collects empty returnable jars.",
    icon: Truck,
  },
] as const;

const appFeatures = [
  {
    label: "One-tap reorder",
    detail: "Add extra jars or meeting cases in seconds.",
    icon: RefreshCw,
  },
  {
    label: "Live delivery tracking",
    detail: "Real-time ETA notifications for facility managers.",
    icon: Truck,
  },
  {
    label: "Automated invoices",
    detail: "Download GST-ready monthly billing statements.",
    icon: FileText,
  },
  {
    label: "Consumption reports",
    detail: "Monitor usage across floors and departments.",
    icon: BarChart3,
  },
] as const;

const stats = [
  { value: 500, suffix: "+", label: "Corporate offices served" },
  { value: 99, suffix: "%", label: "On-time scheduled delivery" },
  { value: 4, suffix: "", label: "Alkaline product formats" },
  { value: 24, suffix: "h", label: "Dedicated account support" },
] as const;

export function AppSection() {
  return (
    <section className="home-section home-section-rule" aria-labelledby="home-app-title">
      <div className="dp-container">
        <div className="home-app-panel">
          <div className="home-app-content">
            <h2 id="home-app-title" className="home-display-heading mb-3">
              Your water supply, in one app
            </h2>
            <p className="text-ink-secondary">
              Give your facilities team one place to track deliveries, manage invoices, and monitor
              water usage.
            </p>
            <ul className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {appFeatures.map(({ label, detail, icon: Icon }) => (
                <li key={label} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-navy">{label}</p>
                    <p className="mt-0.5 text-sm leading-snug text-ink-secondary">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link to="/contact">Ask about the app</Link>
              </Button>
              <span className="text-sm text-ink-secondary">Coming to iOS and Android</span>
            </div>
          </div>
          <div className="home-app-visual" aria-hidden="true">
            <div className="w-full max-w-[280px] rounded-[28px] border-4 border-navy bg-background p-4 shadow-[var(--shadow-dp-lg)]">
              <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-border-subtle" />
              <div className="rounded-[16px] bg-navy p-4 text-primary-foreground">
                <p className="text-[11px] tracking-wider text-aqua-bright uppercase">
                  Next Delivery
                </p>
                <p className="mt-1 font-[var(--font-heading)] text-xl font-semibold">
                  Tomorrow, 8:30 AM
                </p>
                <p className="mt-1 text-xs text-primary-foreground/75">
                  18 × 20L Alkaline Jars · Tower B
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-border-subtle px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-navy">Batch Lab pH</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> 8.7 Verified
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border-subtle px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-navy">Monthly Jars Used</span>
                  <span className="font-semibold text-primary">240 / 260</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border-subtle px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-navy">Latest Invoice</span>
                  <span className="font-medium text-aqua">Ready PDF</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-primary py-2.5 text-center text-xs font-semibold text-primary-foreground">
                One-Tap Reorder
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SavingsCalloutSection() {
  return (
    <section className="home-section home-section-rule" aria-labelledby="home-savings-title">
      <div className="dp-container">
        <div className="home-savings-callout">
          <p className="text-sm font-medium text-primary">Savings calculator</p>
          <div>
            <h2 id="home-savings-title" className="home-display-heading">
              What could your office save?
            </h2>
            <p className="mt-2 max-w-lg text-sm text-ink-secondary sm:text-base">
              Compare your current jar costs with DrinkPure and see your monthly and yearly
              estimate.
            </p>
          </div>
          <Button asChild variant="outline" size="md" className="w-fit rounded-full">
            <Link to="/compare">
              Calculate savings
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function PlansPreviewSection() {
  return (
    <section className="home-section home-section-rule" aria-labelledby="home-plans-title">
      <div className="dp-container">
        <div className="home-section-heading">
          <div>
            <h2 id="home-plans-title" className="home-display-heading">
              Plans for your workplace
            </h2>
            <p className="mt-2 text-sm text-ink-secondary sm:text-base">
              Choose scheduled delivery or add dispensers and servicing.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link to="/plans">
              Compare plans
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <ul>
          {corporatePlans.map((plan) => (
            <li key={plan.id} className="home-plan-row">
              <div className="home-plan-name">
                <h3 className="text-xl font-semibold text-navy sm:text-2xl">{plan.name}</h3>
                {plan.popular && <span className="home-plan-badge">Most popular</span>}
              </div>
              <p className="home-plan-description text-sm text-ink-secondary">{plan.tagline}</p>
              <p className="home-plan-price">
                <span className="font-semibold text-navy">{plan.priceLabel}</span>{" "}
                <span className="text-sm text-ink-secondary">{plan.priceUnit}</span>
              </p>
              <Link
                to="/contact"
                search={{ plan: plan.id }}
                aria-label={`Request a quote for ${plan.name}`}
                className="home-link-arrow home-plan-action"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="home-section home-section-rule" aria-labelledby="home-delivery-title">
      <div className="dp-container">
        <div className="home-delivery-layout">
          <h2 id="home-delivery-title" className="home-display-heading">
            How delivery works
          </h2>
          <ol>
            {steps.map(({ num, title, description, icon: Icon }) => (
              <li key={num} className="home-delivery-step">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-semibold text-navy">{title}</h3>
                  <p className="mt-1 text-sm text-ink-secondary">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function StatsAndFinalCtaSection() {
  return (
    <section className="home-section">
      <div className="dp-container">
        <div className="dp-navy-showcase overflow-hidden rounded-[24px] px-5 py-12 text-primary-foreground shadow-[var(--shadow-dp-lg)] sm:px-10 lg:px-12 lg:py-14">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="dp-h2 text-primary-foreground">Built for dependable workplace scale</h2>
            <p className="mt-3 text-sm text-primary-foreground/75 sm:text-base">
              Consistent quality and punctual fulfillment across single-floor studios and
              multi-tower campuses.
            </p>
          </FadeIn>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((item, idx) => (
              <FadeIn key={item.label} delay={idx * 0.06}>
                <div className="dp-stat-tile flex h-full flex-col justify-between rounded-[14px] p-5 sm:p-6">
                  <p className="font-[var(--font-heading)] text-4xl font-semibold tracking-tight text-primary-foreground sm:text-5xl">
                    <CountUpNumber value={item.value} suffix={item.suffix} />
                  </p>
                  <p className="mt-3 text-xs leading-snug text-primary-foreground/75 sm:text-sm">
                    {item.label}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Final CTA bar inside the dark banner */}
          <div className="dp-cta-gradient mt-10 flex flex-col items-center justify-between gap-5 rounded-[16px] border border-primary-foreground/15 px-6 py-7 sm:flex-row sm:px-8">
            <div className="text-center sm:text-left">
              <h3 className="text-2xl font-semibold text-primary-foreground">
                Ready to upgrade your office hydration?
              </h3>
              <p className="mt-1 text-sm text-primary-foreground/80">
                Get tailored volume pricing and a delivery schedule within one business day.
              </p>
            </div>
            <Button asChild variant="onDark" size="md" className="shrink-0 rounded-full">
              <Link to="/contact">
                Request a Corporate Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
