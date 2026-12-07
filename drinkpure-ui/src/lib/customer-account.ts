import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import type { AccessWorkspace, CustomerWorkspace } from "@domain/accounts";
import { accountRequest, adminRequest } from "@/server/admin-auth";
import { ApiError } from "@/server/api-client";
import { recoveryReady } from "@/server/customer-auth";

export const getRecoveryAccess = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  return recoveryReady();
});

export const getCustomerWorkspace = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  try {
    return await accountRequest<CustomerWorkspace>("/v1/account/workspace");
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 403) throw redirect({ to: "/admin" });
    throw error;
  }
});

export const getAccessWorkspace = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  try {
    return await adminRequest<AccessWorkspace & { actor: string }>("/v1/account/access");
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 403) throw redirect({ to: "/admin" });
    throw error;
  }
});
