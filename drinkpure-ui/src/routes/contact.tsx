import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { Card } from "@/components/ui/DrinkPureUI";
import { siteConfig } from "@/config/site";
import { isValidProductSlug } from "@/data/products";
import type { PlanId, ProductSlug } from "@/types";

interface ContactSearch {
  plan?: PlanId;
  product?: ProductSlug;
}

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const out: ContactSearch = {};
    const planVal = search["plan"];
    if (planVal === "business" || planVal === "pro") {
      out.plan = planVal;
    }
    const productVal = search["product"];
    if (typeof productVal === "string" && isValidProductSlug(productVal)) {
      out.product = productVal;
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Contact & Request a Quote | DrinkPure" },
      {
        name: "description",
        content:
          "Request a tailored DrinkPure corporate alkaline water quote for your office or contact our corporate support desk.",
      },
      { property: "og:title", content: "Contact & Request a Quote | DrinkPure" },
      {
        property: "og:description",
        content: "Request a corporate alkaline water quote for your workplace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { plan, product } = Route.useSearch();

  return (
    <>
      <section className="border-b border-border-subtle bg-background pt-14 pb-12">
        <div className="dp-container max-w-3xl text-center">
          <span className="dp-eyebrow">Corporate Sales Desk</span>
          <h1 className="dp-h1 text-navy">Contact & Request a Quote</h1>
          <p className="mt-3 text-base text-ink-secondary sm:text-lg">
            Tell us about your workplace requirements and receive tailored plan pricing and delivery
            schedules.
          </p>
        </div>
      </section>

      <section className="dp-section dp-section-alt">
        <div className="dp-container grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <QuoteForm
              {...(plan ? { defaultPlan: plan } : {})}
              {...(product ? { defaultProduct: product } : {})}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <Card>
              <h2 className="text-xl font-semibold text-navy">Corporate Contact Details</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Reach our account team directly for multi-floor quotes or sample tastings.
              </p>

              <ul className="mt-6 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-primary">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase">Phone</p>
                    <p className="font-medium text-navy">{siteConfig.contact.phone}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase">Email</p>
                    <p className="font-medium text-navy">{siteConfig.contact.email}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-primary">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase">Office</p>
                    <p className="font-medium text-navy">{siteConfig.contact.address}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-primary">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase">
                      Working Hours
                    </p>
                    <p className="font-medium text-navy">{siteConfig.contact.hours}</p>
                  </div>
                </li>
              </ul>
            </Card>

            {/* Minimal stylized service-area map placeholder */}
            <Card className="overflow-hidden p-0">
              <div className="dp-hero-beam flex min-h-[200px] flex-col items-center justify-center border-b border-border-subtle p-6 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-dp-md)]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 font-[var(--font-heading)] text-lg font-semibold text-navy">
                  Corporate Distribution Hub
                </p>
                <p className="mt-1 max-w-xs text-xs text-ink-secondary">
                  Same-day business park coverage across major corporate corridors.
                </p>
              </div>
              <div className="bg-card px-5 py-3 text-xs text-muted-foreground">
                Map embed placeholder — add your interactive office coordinates when ready.
              </div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
