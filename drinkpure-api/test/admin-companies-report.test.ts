import { describe, expect, it } from "vitest";
import { createAdminDemoData } from "./fixtures.ts";
import { buildAdminCompanies } from "../src/domain/admin-companies-report.ts";
import { buildAdminDashboard } from "../src/domain/admin-dashboard-report.ts";

describe("Admin Companies directory", () => {
  const data = createAdminDemoData(new Date("2026-04-30T18:45:00Z"));

  it("matches the dashboard for monthly bottles and billing across company offices", () => {
    const directory = buildAdminCompanies(data);
    const dashboard = buildAdminDashboard(data);
    expect(directory.companies).toHaveLength(16);
    expect(directory.bottles).toBe(dashboard.bottlesOrdered);
    expect(directory.billedMinor).toBe(dashboard.billedMinor);
    expect(directory.unsettled).toBe(dashboard.priorUnsettled);
    expect(directory.companies.find((company) => company.id === "company-2")).toMatchObject({
      bottles: 252,
      billedMinor: 201_600,
      offices: ["Indiranagar", "Electronic City"],
    });
  });

  it("distinguishes a missing previous bill from an unsettled bill", () => {
    const { companies } = buildAdminCompanies(data);
    expect(companies.find((company) => company.id === "company-16")?.settlement).toBeNull();
    expect(companies.find((company) => company.id === "company-3")?.settlement).toBe(false);
  });
});
