import { describe, expect, it } from "vitest";

import { officeBenefits, purificationStages } from "@/data/purification";

// The site copy and the "Stage 01 → 07" legend both promise seven stages,
// so the dataset itself has to hold exactly seven in order.
describe("Purification stages", () => {
  it("lists exactly seven stages numbered 1 through 7", () => {
    expect(purificationStages).toHaveLength(7);
    expect(purificationStages.map((stage) => stage.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("gives every stage a unique title, plain-language chip and icon", () => {
    const titles = new Set(purificationStages.map((stage) => stage.title));
    expect(titles.size).toBe(7);

    for (const stage of purificationStages) {
      expect(stage.description.length).toBeGreaterThan(20);
      expect(stage.chip.length).toBeGreaterThan(2);
      expect(stage.icon).toBeTruthy();
    }
  });

  it("keeps the supporting office benefits unique", () => {
    const labels = officeBenefits.map((benefit) => benefit.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});
