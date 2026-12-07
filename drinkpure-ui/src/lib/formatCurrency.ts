import { siteConfig } from "@/config/site";

export function formatCurrency(amount: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(siteConfig.currency.locale, {
    style: "currency",
    currency: siteConfig.currency.code,
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(amount);
}
