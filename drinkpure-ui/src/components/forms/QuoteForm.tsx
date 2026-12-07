import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Select from "@radix-ui/react-select";
import { AlertCircle, Check, CheckCircle2, ChevronDown } from "lucide-react";
import { Button, Card } from "@/components/ui/DrinkPureUI";
import { products } from "@/data/products";
import { quoteFormSchema, type QuoteFormValues } from "@domain/quote";
import { useServerFn } from "@tanstack/react-start";
import { submitQuote } from "@/lib/quote";
import { cn } from "@/lib/utils";
import type { PlanId, ProductSlug } from "@/types";

interface QuoteFormProps {
  defaultPlan?: PlanId;
  defaultProduct?: ProductSlug;
}

const frequencyOptions = [
  { value: "weekly", label: "Weekly delivery" },
  { value: "bi-weekly", label: "Bi-weekly delivery" },
  { value: "monthly", label: "Monthly delivery" },
] as const;

export function QuoteForm({ defaultPlan, defaultProduct }: QuoteFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");
  const sendQuote = useServerFn(submitQuote);
  const request = useRef<{ id: string; signature: string } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      companyName: "",
      contactPerson: "",
      workEmail: "",
      phone: "",
      employees: 50,
      products: defaultProduct ? [defaultProduct] : ["20l-jar"],
      plan: defaultPlan ?? "pro",
      deliveryFrequency: "weekly",
      message: "",
    },
  });

  useEffect(() => {
    if (defaultPlan) setValue("plan", defaultPlan);
  }, [defaultPlan, setValue]);

  useEffect(() => {
    if (defaultProduct) setValue("products", [defaultProduct]);
  }, [defaultProduct, setValue]);

  const selectedProducts = watch("products");

  const toggleProduct = (slug: ProductSlug) => {
    const next = selectedProducts.includes(slug)
      ? selectedProducts.filter((s) => s !== slug)
      : [...selectedProducts, slug];
    setValue("products", next, { shouldValidate: true });
  };

  const onSubmit = async (values: QuoteFormValues) => {
    setServerError("");
    setSubmitted(false);
    const signature = JSON.stringify(values);
    if (request.current?.signature !== signature)
      request.current = { id: crypto.randomUUID(), signature };
    try {
      const result = await sendQuote({ data: { id: request.current.id, quote: values } });
      if (!result.ok) {
        setServerError(result.message);
        return;
      }
    } catch {
      setServerError("We couldn’t submit your request. Please try again.");
      return;
    }
    request.current = null;
    setSubmitted(true);
    reset({
      companyName: "",
      contactPerson: "",
      workEmail: "",
      phone: "",
      employees: 50,
      products: defaultProduct ? [defaultProduct] : ["20l-jar"],
      plan: defaultPlan ?? "pro",
      deliveryFrequency: "weekly",
      message: "",
    });
  };

  return (
    <Card>
      <h2 className="text-2xl font-semibold text-navy">Request a Corporate Quote</h2>
      <p className="mt-1.5 text-sm text-ink-secondary">
        Share your team size and hydration preferences. Our corporate desk responds within one
        business day.
      </p>

      {submitted && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-[12px] border border-success/30 bg-success-soft p-4 text-sm text-success"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Quote request received</p>
            <p className="mt-0.5 text-xs text-success/90">
              Thank you. The corporate sales desk will review your request.
            </p>
          </div>
        </div>
      )}

      {serverError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {serverError}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor="q-company" className="text-sm font-medium text-foreground">
              Company name <span className="text-destructive">*</span>
            </label>
            <input
              id="q-company"
              type="text"
              placeholder="Acme Technologies Pvt Ltd"
              aria-invalid={Boolean(errors.companyName)}
              {...register("companyName")}
              className={cn(
                "w-full rounded-[10px] border bg-background px-3.5 py-2.5 text-sm focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint",
                errors.companyName ? "border-destructive" : "border-border",
              )}
            />
            {errors.companyName && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.companyName.message}</span>
              </p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="q-person" className="text-sm font-medium text-foreground">
              Contact person <span className="text-destructive">*</span>
            </label>
            <input
              id="q-person"
              type="text"
              placeholder="Ananya Sharma"
              aria-invalid={Boolean(errors.contactPerson)}
              {...register("contactPerson")}
              className={cn(
                "w-full rounded-[10px] border bg-background px-3.5 py-2.5 text-sm focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint",
                errors.contactPerson ? "border-destructive" : "border-border",
              )}
            />
            {errors.contactPerson && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.contactPerson.message}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor="q-email" className="text-sm font-medium text-foreground">
              Work email <span className="text-destructive">*</span>
            </label>
            <input
              id="q-email"
              type="email"
              placeholder="ananya@company.com"
              aria-invalid={Boolean(errors.workEmail)}
              {...register("workEmail")}
              className={cn(
                "w-full rounded-[10px] border bg-background px-3.5 py-2.5 text-sm focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint",
                errors.workEmail ? "border-destructive" : "border-border",
              )}
            />
            {errors.workEmail && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.workEmail.message}</span>
              </p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="q-phone" className="text-sm font-medium text-foreground">
              Phone <span className="text-xs text-muted-foreground">(optional)</span>
            </label>
            <input
              id="q-phone"
              type="tel"
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
              className={cn(
                "w-full rounded-[10px] border bg-background px-3.5 py-2.5 text-sm focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint",
                errors.phone ? "border-destructive" : "border-border",
              )}
            />
            {errors.phone && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.phone.message}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor="q-employees" className="text-sm font-medium text-foreground">
              Number of employees <span className="text-destructive">*</span>
            </label>
            <input
              id="q-employees"
              type="number"
              min="1"
              aria-invalid={Boolean(errors.employees)}
              {...register("employees", { valueAsNumber: true })}
              className={cn(
                "w-full rounded-[10px] border bg-background px-3.5 py-2.5 text-sm focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint",
                errors.employees ? "border-destructive" : "border-border",
              )}
            />
            {errors.employees && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.employees.message}</span>
              </p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="q-frequency" className="text-sm font-medium text-foreground">
              Delivery frequency <span className="text-destructive">*</span>
            </label>
            <Controller
              name="deliveryFrequency"
              control={control}
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger
                    id="q-frequency"
                    aria-label="Delivery frequency"
                    className="inline-flex w-full items-center justify-between rounded-[10px] border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint"
                  >
                    <Select.Value placeholder="Choose frequency" />
                    <Select.Icon>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content className="z-50 overflow-hidden rounded-[12px] border border-border-subtle bg-popover p-1 shadow-[var(--shadow-dp-md)]">
                      <Select.Viewport>
                        {frequencyOptions.map((opt) => (
                          <Select.Item
                            key={opt.value}
                            value={opt.value}
                            className="relative flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-foreground outline-none select-none data-[highlighted]:bg-brand-soft data-[highlighted]:text-primary"
                          >
                            <Select.ItemText>{opt.label}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="h-4 w-4 text-primary" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>
              )}
            />
            {errors.deliveryFrequency && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.deliveryFrequency.message}</span>
              </p>
            )}
          </div>
        </div>

        {/* Products of interest */}
        <fieldset className="space-y-2.5">
          <legend className="text-sm font-medium text-foreground">
            Products of interest <span className="text-destructive">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {products.map((product) => {
              const checked = selectedProducts.includes(product.slug);
              return (
                <label
                  key={product.slug}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-2.5 text-sm transition-colors",
                    checked
                      ? "border-primary bg-brand-soft text-navy"
                      : "border-border-subtle bg-background text-ink-secondary hover:border-border",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProduct(product.slug)}
                    className="h-4 w-4 accent-[var(--color-primary-600)]"
                  />
                  <span>
                    <span className="block font-medium text-navy">{product.shortName}</span>
                    <span className="text-xs text-muted-foreground">{product.sizeLabel}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.products && (
            <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.products.message}</span>
            </p>
          )}
        </fieldset>

        {/* Preferred plan */}
        <fieldset className="space-y-2.5">
          <legend className="text-sm font-medium text-foreground">
            Preferred plan <span className="text-destructive">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { id: "business", title: "Business", sub: "Standard office supply" },
              { id: "pro", title: "Business Pro", sub: "Includes dispensers & servicing" },
            ].map((option) => (
              <label
                key={option.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-3 text-sm transition-colors",
                  watch("plan") === option.id
                    ? "border-primary bg-brand-soft"
                    : "border-border-subtle bg-background hover:border-border",
                )}
              >
                <input
                  type="radio"
                  value={option.id}
                  {...register("plan")}
                  className="h-4 w-4 accent-[var(--color-primary-600)]"
                />
                <span>
                  <span className="block font-medium text-navy">{option.title}</span>
                  <span className="text-xs text-muted-foreground">{option.sub}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.plan && (
            <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.plan.message}</span>
            </p>
          )}
        </fieldset>

        <div className="grid gap-1.5">
          <label htmlFor="q-message" className="text-sm font-medium text-foreground">
            Additional notes <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="q-message"
            rows={3}
            placeholder="Tell us about multiple floors, dispenser count, or custom branding needs..."
            {...register("message")}
            className="w-full rounded-[10px] border border-border bg-background px-3.5 py-2.5 text-sm focus:border-brand-active focus:outline-none focus:ring-2 focus:ring-brand-tint"
          />
          {errors.message && (
            <p role="alert" className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.message.message}</span>
            </p>
          )}
        </div>

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? "Sending..." : "Request a Corporate Quote"}
        </Button>
      </form>
    </Card>
  );
}
