import { z } from "zod";

export type AccountRole = "admin" | "staff" | "customer";
export type StaffRole = Exclude<AccountRole, "customer">;

export const emailAddress = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const accountPassword = z.string().min(12).max(72).refine(
  (value) => new TextEncoder().encode(value).length <= 72,
  "Use a password of at least 12 characters and at most 72 bytes.",
);

export const accessChange = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("membership"), userId: z.uuid(), companyId: z.string().trim().min(1).max(100), active: z.boolean() }),
  z.object({ kind: z.literal("staff"), userId: z.uuid(), active: z.boolean() }),
]);

export type AccessChange = z.infer<typeof accessChange>;

export interface CustomerWorkspace {
  email: string;
  requestedCompany: string | null;
  companies: { id: string; name: string }[];
  orders: { id: string; companyId: string; placedOn: string; requestedOn: string; status: string;
    lines: { product: string; quantity: number; unit: string }[] }[];
  deliveries: { id: string; orderId: string; companyId: string; day: string; start: string; end: string; status: string }[];
  bills: { id: string; companyId: string; month: string; billed: number; paid: number; balance: number;
    payments: { id: string; day: string; amountMinor: number; method: string }[] }[];
}

export interface AccessWorkspace {
  people: { id: string; email: string; requestedCompany: string | null; role: StaffRole | null;
    staffActive: boolean; companyIds: string[] }[];
  companies: { id: string; name: string }[];
}
