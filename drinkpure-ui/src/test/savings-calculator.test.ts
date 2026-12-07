import { describe, expect, it } from "vitest";
import { calculateSavings } from "@/hooks/useSavingsCalculator";

describe("calculateSavings", () => {
  it("returns empty state when required fields are blank", () => {
    const res = calculateSavings(
      { jarsPerDay: "", currentCostPerJar: "", workingDays: "26" },
      "monthly",
    );
    expect(res.state).toBe("empty");
  });

  it("calculates monthly savings accurately with default 26 working days", () => {
    const res = calculateSavings(
      { jarsPerDay: "10", currentCostPerJar: "85", workingDays: "" },
      "monthly",
      60,
    );
    expect(res.state).toBe("positive");
    expect(res.yourCost).toBe(22100);
    expect(res.ourCost).toBe(15600);
    expect(res.saving).toBe(6500);
    expect(res.savingPct).toBeCloseTo((6500 / 22100) * 100, 4);
  });

  it("calculates yearly savings accurately across 12 months", () => {
    const res = calculateSavings(
      { jarsPerDay: "5", currentCostPerJar: "80", workingDays: "22" },
      "yearly",
      60,
    );
    expect(res.state).toBe("positive");
    expect(res.yourCost).toBe(5 * 80 * 22 * 12);
    expect(res.ourCost).toBe(5 * 60 * 22 * 12);
    expect(res.saving).toBe(5 * 20 * 22 * 12);
    expect(res.savingPct).toBe(25);
  });

  it("returns negative state with zeroed saving when user pays less or equal to listed price", () => {
    const res = calculateSavings(
      { jarsPerDay: "10", currentCostPerJar: "55", workingDays: "26" },
      "monthly",
      60,
    );
    expect(res.state).toBe("negative");
    expect(res.saving).toBe(0);
  });

  it("rejects out-of-range working days and non-positive values", () => {
    const badDays = calculateSavings(
      { jarsPerDay: "10", currentCostPerJar: "85", workingDays: "35" },
      "monthly",
      60,
    );
    expect(badDays.state).toBe("invalid");
    expect(badDays.errors.workingDays).toBeDefined();

    const zeroJars = calculateSavings(
      { jarsPerDay: "0", currentCostPerJar: "85", workingDays: "26" },
      "monthly",
      60,
    );
    expect(zeroJars.state).toBe("invalid");
    expect(zeroJars.errors.jarsPerDay).toBeDefined();
  });
});
