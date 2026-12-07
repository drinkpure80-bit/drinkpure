import { useMemo } from "react";
import { siteConfig } from "@/config/site";
import { calculatorSchema } from "@/schemas/calculator";
import type { SavingsResult } from "@/types";

export type CalculatorPeriod = "monthly" | "yearly";

export interface RawCalculatorInputs {
  jarsPerDay: string;
  currentCostPerJar: string;
  workingDays: string;
}

export function calculateSavings(
  raw: RawCalculatorInputs,
  period: CalculatorPeriod,
  ourPricePerJar: number = siteConfig.ourPricePerJar,
): SavingsResult {
  const jarsTrim = raw.jarsPerDay.trim();
  const costTrim = raw.currentCostPerJar.trim();
  const daysTrim = raw.workingDays.trim();

  if (jarsTrim === "" && costTrim === "") {
    return { state: "empty", yourCost: 0, ourCost: 0, saving: 0, savingPct: 0, errors: {} };
  }

  const errors: SavingsResult["errors"] = {};

  const parsedJars = jarsTrim === "" ? Number.NaN : Number(jarsTrim);
  const parsedCost = costTrim === "" ? Number.NaN : Number(costTrim);
  const parsedDays = daysTrim === "" ? siteConfig.defaultWorkingDays : Number(daysTrim);

  const parsed = calculatorSchema.safeParse({
    jarsPerDay: parsedJars,
    currentCostPerJar: parsedCost,
    workingDays: parsedDays,
  });

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "jarsPerDay" && !errors.jarsPerDay) errors.jarsPerDay = issue.message;
      if (field === "currentCostPerJar" && !errors.currentCostPerJar)
        errors.currentCostPerJar = issue.message;
      if (field === "workingDays" && !errors.workingDays) errors.workingDays = issue.message;
    }
    if (jarsTrim === "" || costTrim === "") {
      return { state: "empty", yourCost: 0, ourCost: 0, saving: 0, savingPct: 0, errors };
    }
    return { state: "invalid", yourCost: 0, ourCost: 0, saving: 0, savingPct: 0, errors };
  }

  const { jarsPerDay, currentCostPerJar, workingDays } = parsed.data;
  const multiplier = period === "yearly" ? workingDays * 12 : workingDays;
  const yourCost = jarsPerDay * currentCostPerJar * multiplier;
  const ourCost = jarsPerDay * ourPricePerJar * multiplier;
  const saving = yourCost - ourCost;
  const savingPct = yourCost > 0 ? (saving / yourCost) * 100 : 0;

  if (saving <= 0) {
    return { state: "negative", yourCost, ourCost, saving: 0, savingPct: 0, errors: {} };
  }

  return {
    state: "positive",
    yourCost,
    ourCost,
    saving,
    savingPct,
    errors: {},
  };
}

export function useSavingsCalculator(
  { jarsPerDay, currentCostPerJar, workingDays }: RawCalculatorInputs,
  period: CalculatorPeriod,
) {
  return useMemo(
    () => calculateSavings({ jarsPerDay, currentCostPerJar, workingDays }, period),
    [jarsPerDay, currentCostPerJar, workingDays, period],
  );
}
