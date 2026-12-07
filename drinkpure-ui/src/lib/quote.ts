import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { z } from "zod";
import { quoteFormSchema } from "@domain/quote";
import { sessionToken } from "@/server/admin-auth";
import { apiRequest, ApiError } from "@/server/api-client";

export const submitQuote = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), quote: quoteFormSchema }))
  .handler(async ({ data }) => {
    try {
      const source = getRequestIP({ xForwardedFor: process.env["VERCEL"] === "1" }) ?? "unknown";
      const token = await sessionToken().catch(() => null);
      await apiRequest("/v1/quotes", { body: { ...data, source }, ...(token ? { token } : {}) });
      return { ok: true } as const;
    } catch (error) {
      const message =
        error instanceof ApiError && error.statusCode === 429
          ? "Too many requests. Please try again later."
          : "We couldn’t submit your request. Your details are still here, so you can try again.";
      return { ok: false, message } as const;
    }
  });
