import { describe, expect, it } from "vitest";
import { createAdminDemoData } from "./fixtures.ts";
import { buildAdminCompanies } from "../src/domain/admin-companies-report.ts";
import { buildAdminCompanyProfile } from "../src/domain/admin-company-profile-report.ts";
import { buildAdminDashboard } from "../src/domain/admin-dashboard-report.ts";

describe("Admin company profile", () => {
  it("scopes history to the company and shares its monthly totals with the directory", () => {
    const data = createAdminDemoData(new Date("2026-04-30T18:45:00Z"));
    const companyId = "company-2";
    const profile = buildAdminCompanyProfile(data, companyId);
    const directoryRow = buildAdminCompanies(data).companies.find(
      (company) => company.id === companyId,
    );

    expect(profile).toMatchObject({
      bottlesOrdered: directoryRow?.bottles,
      billed: directoryRow?.billedMinor,
    });
    expect(profile?.orders).toHaveLength(4);
    expect(
      profile?.deliveries
        .map(({ orderId }) => orderId)
        .every((id) =>
          data.orders.some((order) => order.id === id && order.companyId === companyId),
        ),
    ).toBe(true);
    expect(profile?.deliveries[0]?.status).toBe("partial");
  });

  it("reports a settlement change across views without changing payment amounts", () => {
    const data = createAdminDemoData(new Date("2026-04-30T18:45:00Z"));
    const companyId = "company-2";
    const bill = data.bills.find(
      (bill) => bill.companyId === companyId && bill.month === data.previousMonth,
    );
    expect(bill).toBeDefined();
    if (!bill) throw new Error("Expected a previous bill");
    const before = buildAdminCompanyProfile(data, companyId)?.previousBill;
    bill.settled = false;
    const after = buildAdminCompanyProfile(data, companyId)?.previousBill;

    expect(before?.settled).toBe(true);
    expect(after).toEqual({ ...before, settled: false });
    expect(
      buildAdminCompanies(data).companies.find((company) => company.id === companyId)?.settlement,
    ).toBe(false);
    expect(buildAdminDashboard(data, companyId).priorUnsettled).toBe(1);
  });

  it("distinguishes an unknown company from a company with no previous bill", () => {
    const data = createAdminDemoData(new Date("2026-04-30T18:45:00Z"));
    expect(buildAdminCompanyProfile(data, "missing")).toBeNull();
    expect(buildAdminCompanyProfile(data, "company-16")?.previousBill).toBeNull();
  });
});
