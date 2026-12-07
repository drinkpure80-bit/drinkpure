import { z } from "zod";

const id = z.string().trim().min(1).max(100);
const short = z.string().trim().min(1).max(150);
const note = z.string().trim().max(500);
const reason = note.min(1);
const day = z.iso.date();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const amount = z.number().int().min(0).max(100_000_000);
const quantity = z.number().int().min(0).max(100_000);
const product = z.enum(["20l-jar", "1l-bottle", "500ml-bottle", "glass-bottle"]);

export const adminCommand = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("company"),
    id: id.optional(),
    name: short,
    city: short,
    primaryContact: short,
    primaryContactEmail: z.email().max(254),
    billingContact: short,
    billingAddress: reason,
    phone: note,
  }),
  z.object({
    type: z.literal("contact"),
    id: id.optional(),
    companyId: id,
    name: short,
    role: z.enum(["Operations", "Billing"]),
    email: z.email().max(254),
    phone: note,
    makeDefault: z.boolean(),
  }),
  z.object({ type: z.literal("archive-contact"), id, archived: z.boolean() }),
  z.object({ type: z.literal("archive-company"), id, archived: z.boolean() }),
  z.object({
    type: z.literal("location"),
    id: id.optional(),
    companyId: id,
    name: short,
    address: reason,
    contact: short,
    instructions: note,
  }),
  z.object({ type: z.literal("archive-location"), id, archived: z.boolean() }),
  z.object({
    type: z.literal("order"),
    id: id.optional(),
    companyId: id,
    locationId: id,
    placedOn: day,
    requestedOn: day,
    confirm: z.boolean(),
    lines: z
      .array(z.object({ productId: product, quantity: quantity.min(1), unitPriceMinor: amount }))
      .min(1)
      .max(4),
  }),
  z.object({ type: z.literal("close-order"), id, reason }),
  z.object({
    type: z.literal("schedule"),
    orderId: id,
    day,
    start: time,
    end: time,
    assignee: short,
    lines: z.array(z.object({ id, quantity })).min(1).max(4),
  }),
  z.object({
    type: z.literal("reschedule"),
    id,
    day,
    start: time,
    end: time,
    assignee: short,
    reason,
  }),
  z.object({ type: z.literal("dispatch"), id }),
  z.object({ type: z.literal("cancel-stop"), id, reason }),
  z.object({ type: z.literal("fail-stop"), id, reason }),
  z.object({
    type: z.literal("complete"),
    id,
    lines: z
      .array(z.object({ id, accepted: quantity }))
      .min(1)
      .max(4),
  }),
  z.object({
    type: z.literal("reconcile"),
    id,
    reason,
    lines: z
      .array(z.object({ id, returned: quantity, damaged: quantity }))
      .min(1)
      .max(4),
  }),
  z.object({
    type: z.literal("stock"),
    productId: product,
    kind: z.enum(["receipt", "count", "damage", "return", "empty-jar"]),
    quantity,
    reason,
    reference: note,
  }),
  z.object({
    type: z.literal("settlement"),
    id,
    companyId: id.optional(),
    settled: z.boolean(),
    note,
  }),
  z.object({
    type: z.literal("payment"),
    id,
    amount: amount.min(1),
    day,
    method: short,
    reference: short,
  }),
]);

export type AdminCommand = z.infer<typeof adminCommand>;

export const adminSubmission = z.object({ key: z.uuid(), command: adminCommand });
export type AdminSubmission = z.infer<typeof adminSubmission>;
