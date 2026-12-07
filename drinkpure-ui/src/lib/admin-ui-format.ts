import type { AdminSearch } from "@/lib/admin-search";
import { formatCurrency } from "@/lib/formatCurrency";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const money = (minor: number) => formatCurrency(minor / 100, 2);
export const formatDay = (day: string) => dateFormat.format(new Date(`${day}T00:00:00Z`));
export const formatMonth = (month: string) => monthFormat.format(new Date(`${month}-01T00:00:00Z`));
export const refLabel = (id: string) =>
  id.replace(/([a-f0-9]{8})-[a-f0-9-]{27,}/i, "$1").toUpperCase();
export const str = (form: FormData, field: string) => String(form.get(field) ?? "").trim();
export const minor = (form: FormData, field: string) => Math.round(Number(str(form, field)) * 100);

export function matchesSearch(values: string[], search?: string) {
  return !search || values.some((value) => value.toLowerCase().includes(search.toLowerCase()));
}

export function withinDates(day: string, search: AdminSearch) {
  return (!search.from || day >= search.from) && (!search.until || day <= search.until);
}

export function pageRecords<T>(items: T[], search: AdminSearch, size = 12) {
  const page = Math.min(search.page ?? 1, Math.max(1, Math.ceil(items.length / size)));
  return { page, items: items.slice((page - 1) * size, page * size) };
}
