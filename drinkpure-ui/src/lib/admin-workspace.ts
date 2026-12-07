import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { adminSubmission } from "@domain/admin-command";
import type { AdminData } from "@domain/records";
import { adminRequest } from "@/server/admin-auth";

export const adminPageHeaders = () => ({
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
});

export type AdminWorkspace = { data: AdminData; actor: string; canEdit: boolean };
export type AdminMutationResult = { ok: true; record: string } | { ok: false; message: string };

export const getAdminWorkspace = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  return adminRequest<AdminWorkspace>("/v1/admin/workspace");
});

export const mutateAdminWorkspace = createServerFn({ method: "POST" })
  .validator(adminSubmission)
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    return adminRequest<AdminMutationResult>("/v1/admin/commands", data);
  });
