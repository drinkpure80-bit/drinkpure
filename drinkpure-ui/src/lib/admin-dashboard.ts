import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import type { AdminDashboardReport } from "@domain/admin-dashboard-report";
import { adminRequest } from "@/server/admin-auth";

export const getAdminDashboard = createServerFn({ method: "GET" })
  .validator(z.object({ companyId: z.string().max(100).optional() }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const params = new URLSearchParams(data.companyId ? { company: data.companyId } : {});
    return adminRequest<AdminDashboardReport & { actor: string }>(`/v1/admin/dashboard?${params}`);
  });
