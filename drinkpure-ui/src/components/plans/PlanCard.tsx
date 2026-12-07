import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, X } from "lucide-react";
import { Badge, Button } from "@/components/ui/DrinkPureUI";
import { cn } from "@/lib/utils";
import type { CorporatePlan } from "@/types";

export function PlanCard({ plan }: { plan: CorporatePlan }) {
  const isPro = Boolean(plan.popular);

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[20px] bg-card transition-transform duration-200",
        isPro
          ? "border-2 border-primary shadow-[var(--shadow-dp-lg)] lg:scale-[1.02]"
          : "border border-border-subtle shadow-[var(--shadow-dp-sm)]",
      )}
    >
      <div className="flex flex-1 flex-col p-7 sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-navy">{plan.name}</h2>
          {isPro && <Badge variant="popular">Most Popular</Badge>}
        </div>

        <p className="text-sm leading-relaxed text-ink-secondary">{plan.tagline}</p>

        {/* Pricing & CTA row inspired by design4 structure */}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-y border-border-subtle py-5">
          <div>
            <p className="font-[var(--font-heading)] text-4xl font-semibold text-navy">
              {plan.priceLabel}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{plan.priceUnit}</p>
          </div>
          <Button
            asChild
            variant={isPro ? "primary" : "outline"}
            size="sm"
            className="rounded-full"
          >
            <Link to="/contact" search={{ plan: plan.id }}>
              Get this plan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <ul className="mt-6 flex-1 space-y-3">
          {plan.features.map((feature) => (
            <li key={feature.label} className="flex items-start gap-3 text-sm">
              {feature.included ? (
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-aqua-soft text-aqua">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                </span>
              ) : (
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground/60">
                  <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </span>
              )}
              <span className={cn(feature.included ? "text-foreground" : "text-muted-foreground")}>
                {feature.label}
                {feature.detail && (
                  <span className="ml-1.5 text-xs text-muted-foreground">({feature.detail})</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Subtle fluid water-blue bottom visual band inspired by design4 structure */}
      <div
        aria-hidden="true"
        className={cn("h-20 w-full", isPro ? "dp-plan-wave-pro" : "dp-plan-wave-standard")}
      />
    </article>
  );
}
