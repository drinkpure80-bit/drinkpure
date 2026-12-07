import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Droplets, Leaf, ShieldCheck } from "lucide-react";
import aboutOfficeImg from "@/assets/about-office.png";
import { Button, Card } from "@/components/ui/DrinkPureUI";
import { FadeIn } from "@/components/ui/MotionPrimitives";

const values = [
  {
    title: "Verified Purity",
    description:
      "Every production lot is lab-tested for pH stability, mineral balance, and zero contaminants.",
    icon: ShieldCheck,
  },
  {
    title: "Balanced Hydration",
    description:
      "Naturally ionized 8.5–9.0 pH water crafted for crisp taste through long workdays.",
    icon: Droplets,
  },
  {
    title: "Closed-Loop Sustainability",
    description:
      "Returnable 20L jars and flint glass crates dramatically reduce workplace plastic waste.",
    icon: Leaf,
  },
  {
    title: "Operational Reliability",
    description: "Predictable logistics, transparent billing, and proactive dispenser maintenance.",
    icon: CheckCircle2,
  },
] as const;

const team = [
  { name: "Rohan Mehta", role: "Chief Executive Officer", initials: "RM" },
  { name: "Kavita Nair", role: "Head of Water Quality & Lab", initials: "KN" },
  { name: "Arjun Verma", role: "VP of Corporate Logistics", initials: "AV" },
  { name: "Meera Deshmukh", role: "Director of Client Success", initials: "MD" },
] as const;

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | DrinkPure" },
      {
        name: "description",
        content:
          "Learn how DrinkPure supplies certified alkaline water, returnable hydration formats, and dependable logistics to corporate offices.",
      },
      { property: "og:title", content: "About Us | DrinkPure" },
      {
        property: "og:description",
        content: "Learn about DrinkPure's mission, quality standards, and leadership team.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <section className="border-b border-border-subtle bg-background pt-14 pb-12">
        <div className="dp-container max-w-3xl text-center">
          <span className="dp-eyebrow">Our Company</span>
          <h1 className="dp-h1 text-navy">About DrinkPure</h1>
          <p className="mt-3 text-base text-ink-secondary sm:text-lg">
            We set out to replace unpredictable office water vendors with lab-verified alkaline
            hydration and disciplined corporate service.
          </p>
        </div>
      </section>

      {/* Story: two columns */}
      <section className="dp-section bg-background">
        <div className="dp-container grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <FadeIn className="space-y-4 lg:col-span-6">
            <h2 className="dp-h2 text-navy">Built specifically for modern workplaces</h2>
            <p className="text-base leading-relaxed text-ink-secondary">
              Most workplaces settle for generic water jars with inconsistent mineral profiles,
              missed deliveries, and paper invoicing. DrinkPure was built from the ground up to
              serve corporate offices with clinical quality control and frictionless replenishment.
            </p>
            <p className="text-base leading-relaxed text-ink-secondary">
              From automated 7-stage jar sanitization to boardroom glass crates and real-time
              delivery tracking, every detail is engineered so teams stay focused and hydrated.
            </p>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-6">
            <div className="overflow-hidden rounded-[20px] border border-border-subtle shadow-[var(--shadow-dp-md)]">
              <img
                src={aboutOfficeImg}
                alt="Modern bright corporate office pantry equipped with DrinkPure alkaline water"
                width={656}
                height={600}
                loading="lazy"
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Mission & values */}
      <section className="dp-section dp-section-alt border-y border-border-subtle">
        <div className="dp-container">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="dp-h2 text-navy">Mission & Values</h2>
            <p className="mt-2 text-sm text-ink-secondary sm:text-base">
              Four principles that guide every batch we bottle and every delivery we make.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((val, idx) => {
              const Icon = val.icon;
              return (
                <FadeIn key={val.title} delay={idx * 0.05} className="h-full">
                  <Card className="h-full p-6">
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-tint text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold text-navy">{val.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {val.description}
                    </p>
                  </Card>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="dp-section bg-background">
        <div className="dp-container">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="dp-h2 text-navy">Leadership Team</h2>
            <p className="mt-2 text-sm text-ink-secondary sm:text-base">
              Operations, water science, and enterprise service specialists behind DrinkPure.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <Card key={member.name} className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft font-[var(--font-heading)] text-xl font-semibold text-navy">
                  {member.initials}
                </div>
                <h3 className="text-lg font-semibold text-navy">{member.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{member.role}</p>
              </Card>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Button asChild size="lg" className="rounded-full">
              <Link to="/contact">
                Request a Corporate Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
