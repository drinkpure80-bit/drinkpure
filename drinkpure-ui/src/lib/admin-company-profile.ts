import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import type { AdminCompanyProfileReport } from "@domain/admin-company-profile-report";
import { adminRequest } from "@/server/admin-auth";
import { ApiError } from "@/server/api-client";
import type { AdminMutationResult } from "@/lib/admin-workspace";

const profileInput = z.object({ companyId: z.string().max(100) });

export const getAdminCompanyProfile = createServerFn({ method: "GET" })
  .validator(profileInput)
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const params = new URLSearchParams({ company: data.companyId });
    try {
      return await adminRequest<{
        report: AdminCompanyProfileReport;
        actor: string;
        canEditSettlement: boolean;
      }>(`/v1/admin/company-profile?${params}`);
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 404) throw notFound();
      throw error;
    }
  });

export const updateAdminCompanySettlement = createServerFn({ method: "POST" })
  .validator(profileInput.extend({ billId: z.string().max(100), settled: z.boolean() }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const result = await adminRequest<AdminMutationResult>("/v1/admin/commands", {
      key: crypto.randomUUID(),
      command: {
        type: "settlement",
        id: data.billId,
        companyId: data.companyId,
        note: "",
        settled: data.settled,
      },
    });
    return result.ok ? ("saved" as const) : ("bill-changed" as const);
  });
