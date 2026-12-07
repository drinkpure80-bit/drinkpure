import { z } from "zod";

export const PRODUCT_SLUGS = ["20l-jar", "1l-bottle", "500ml-bottle", "glass-bottle"] as const;
export const PLAN_IDS = ["business", "pro"] as const;
export const DELIVERY_FREQUENCIES = ["weekly", "bi-weekly", "monthly"] as const;

export const quoteFormSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required").max(150),
  contactPerson: z.string().trim().min(2, "Contact person is required").max(150),
  workEmail: z.string().trim().email("Enter a valid work email address").max(254),
  phone: z
    .string()
    .trim()
    .refine((val) => val === "" || /^[+\d\s()-]{7,20}$/.test(val), {
      message: "Enter a valid phone number",
    }),
  employees: z
    .number({ message: "Enter the number of employees" })
    .int("Enter a whole number")
    .min(1, "Must be at least 1 employee")
    .max(1000000),
  products: z.array(z.enum(PRODUCT_SLUGS)).min(1, "Select at least one product").max(4),
  plan: z.enum(PLAN_IDS, { message: "Select a preferred plan" }),
  deliveryFrequency: z.enum(DELIVERY_FREQUENCIES, {
    message: "Select a delivery frequency",
  }),
  message: z.string().trim().max(500, "Message must be 500 characters or fewer"),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;
