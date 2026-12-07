import { z } from "zod";
import { siteConfig } from "@/config/site";

export const calculatorSchema = z.object({
  jarsPerDay: z
    .number({ message: "Enter a valid number of jars per day" })
    .gt(0, { message: "Jars per day must be greater than 0" }),
  currentCostPerJar: z
    .number({ message: "Enter your current cost per jar" })
    .gt(0, { message: "Current cost per jar must be greater than 0" }),
  workingDays: z
    .number({ message: "Enter working days between 1 and 31" })
    .int({ message: "Working days must be a whole number" })
    .min(1, { message: "Working days must be at least 1" })
    .max(31, { message: "Working days cannot exceed 31" })
    .default(siteConfig.defaultWorkingDays),
});

export type CalculatorValues = z.infer<typeof calculatorSchema>;
