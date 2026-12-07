import { z } from "zod";

const text = z.string().trim().max(150).optional().catch(undefined);
export const adminSearch = z.object({
  q: text,
  company: text,
  status: text,
  month: text,
  day: text,
  from: text,
  until: text,
  product: text,
  location: text,
  assignee: text,
  page: z.coerce.number().int().positive().optional().catch(undefined),
});
export type AdminSearch = z.infer<typeof adminSearch>;
