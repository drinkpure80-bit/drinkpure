import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import type { AdminCompaniesReport } from "@domain/admin-companies-report";
import { adminRequest } from "@/server/admin-auth";

export const getAdminCompanies = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  return adminRequest<{ report: AdminCompaniesReport; actor: string; canEdit: boolean }>(
    "/v1/admin/companies",
  );
});
