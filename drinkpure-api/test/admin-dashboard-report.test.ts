import { describe, expect, it } from "vitest";
import { createAdminDemoData } from "./fixtures.ts";
import { buildAdminDashboard } from "../src/domain/admin-dashboard-report.ts";

describe("Admin dashboard reporting", () => {
  const data = createAdminDemoData(new Date("2026-04-30T18:45:00Z"));

  it("uses the business month and counts cases across placed orders separately from delivery billing", () => {
    const report = buildAdminDashboard(data, "company-2");

    expect(report.asOf.day).toBe("2026-05-01");
    expect(report.previousMonth).toBe("2026-04");
    // Nine cases of 12 today and six crates of 24 requested on a future date.
    expect(report.bottlesOrdered).toBe(252);
    // Seven cases accepted today at the existing ₹288 per-case rate.
    expect(report.billedMinor).toBe(201_600);
    expect(report.today).toHaveLength(1);
    expect(report.today[0]?.exception).toBe("Partial delivery");
    expect(report.volumeTrend.at(-1)).toMatchObject({ ordered: 252, delivered: 84 });
    expect(report.topProducts.map((product) => product.orders)).toEqual([1, 1]);
    expect(report.latestOrders[0]).toMatchObject({
      placedOn: "2026-05-01",
      status: "partial",
    });
  });

  it("shows missing previous bills and preserves warehouse stock when filtering to a company", () => {
    const overview = buildAdminDashboard(data);
    const filtered = buildAdminDashboard(data, "company-16");

    expect(filtered.priorSettled + filtered.priorUnsettled).toBe(0);
    expect(filtered.lowStock).toEqual(overview.lowStock);
    expect(overview.priorSettled + overview.priorUnsettled).toBe(14);
    expect(overview.companies).toHaveLength(16);
  });
});
