import { useState, type InputHTMLAttributes } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/DrinkPureUI";
import { siteConfig } from "@/config/site";
import { useSavingsCalculator, type CalculatorPeriod } from "@/hooks/useSavingsCalculator";
import { formatCurrency } from "@/lib/formatCurrency";

type CalculatorFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "inputMode" | "min" | "max" | "step" | "placeholder" | "required"
> & {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  unit: string;
  error: string | undefined;
  help?: string;
};

function CalculatorField({
  label,
  value,
  onValueChange,
  unit,
  error,
  help,
  ...inputProps
}: CalculatorFieldProps) {
  const hintId = `${inputProps.id}-hint`;

  return (
    <div className="compare-field">
      <label htmlFor={inputProps.id}>{label}</label>
      <div className="compare-field-control">
        <input
          {...inputProps}
          type="number"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error || help ? hintId : undefined}
        />
        <span>{unit}</span>
      </div>
      {error ? (
        <p id={hintId} className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        help && (
          <p id={hintId} className="text-xs text-ink-secondary">
            {help}
          </p>
        )
      )}
    </div>
  );
}

const exampleJars = "10";
const examplePrice = "85";
const defaultDays = String(siteConfig.defaultWorkingDays);
const periods: { value: CalculatorPeriod; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

export function SavingsCalculator() {
  const [jarsPerDay, setJarsPerDay] = useState(exampleJars);
  const [currentCostPerJar, setCurrentCostPerJar] = useState(examplePrice);
  const [workingDays, setWorkingDays] = useState(defaultDays);
  const [period, setPeriod] = useState<CalculatorPeriod>("monthly");

  const result = useSavingsCalculator({ jarsPerDay, currentCostPerJar, workingDays }, period);
  const interval = period === "yearly" ? "year" : "month";
  const benchmark = formatCurrency(siteConfig.ourPricePerJar);
  const isExample =
    jarsPerDay === exampleJars && currentCostPerJar === examplePrice && workingDays === defaultDays;
  const hasEstimate = result.state === "positive" || result.state === "negative";
  const largestCost = Math.max(result.yourCost, result.ourCost);
  const costRows = [
    { id: "current", label: "Current supplier", amount: result.yourCost },
    { id: "drinkpure", label: "DrinkPure", amount: result.ourCost },
  ];

  return (
    <div className="compare-calculator">
      <div className="compare-inputs">
        <div className="compare-input-heading">
          <h2>Your office usage</h2>
          {isExample && <span className="compare-example">Example values</span>}
        </div>

        <div className="compare-fields">
          <CalculatorField
            id="calc-jars"
            label="Jars needed per day"
            value={jarsPerDay}
            onValueChange={setJarsPerDay}
            unit="jars"
            placeholder={exampleJars}
            inputMode="decimal"
            min={0}
            step="any"
            required
            error={result.errors.jarsPerDay}
          />
          <CalculatorField
            id="calc-cost"
            label="What you pay per jar"
            value={currentCostPerJar}
            onValueChange={setCurrentCostPerJar}
            unit={siteConfig.currency.symbol}
            placeholder={examplePrice}
            inputMode="decimal"
            min={0}
            step="any"
            required
            error={result.errors.currentCostPerJar}
          />
          <CalculatorField
            id="calc-days"
            label="Working days per month"
            value={workingDays}
            onValueChange={setWorkingDays}
            unit="days"
            placeholder={defaultDays}
            inputMode="numeric"
            min={1}
            max={31}
            step={1}
            error={result.errors.workingDays}
            help={`Optional. Defaults to ${defaultDays} days.`}
          />
        </div>
      </div>

      <div className="compare-results">
        <div className="compare-results-heading">
          <h2>Estimated savings</h2>
          <fieldset className="compare-period">
            <legend className="sr-only">Estimate period</legend>
            {periods.map(({ value, label }) => (
              <label key={value}>
                <input
                  type="radio"
                  name="compare-period"
                  value={value}
                  checked={period === value}
                  onChange={() => setPeriod(value)}
                  className="sr-only"
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="compare-result-summary" role="status">
          {result.state === "positive" && (
            <>
              <p className="compare-saving">
                <strong>{formatCurrency(result.saving)}</strong>
                <span>per {interval}</span>
              </p>
              <p className="compare-saving-percentage">
                {result.savingPct.toFixed(1)}% lower than your current spend
              </p>
            </>
          )}
          {result.state === "empty" && (
            <p className="compare-result-message">
              Enter your daily jar use and current price to see an estimate.
            </p>
          )}
          {result.state === "invalid" && (
            <p className="compare-result-message">
              Check the highlighted fields to update your estimate.
            </p>
          )}
          {result.state === "negative" && (
            <div>
              <p className="compare-result-message">No estimated savings at the listed price</p>
              <p className="mt-1 text-sm">
                {result.yourCost === result.ourCost
                  ? "Both rates give the same estimated spend."
                  : "Your current rate is lower. Ask us about pricing for your volume."}
              </p>
            </div>
          )}
        </div>

        {hasEstimate && (
          <ul className="compare-costs" aria-label={`Estimated cost per ${interval}`}>
            {costRows.map(({ id, label, amount }) => {
              const ratio = amount / largestCost;
              return (
                <li key={id} className="compare-cost" data-supplier={id}>
                  <span>{label}</span>
                  <strong>{formatCurrency(amount)}</strong>
                  <div className="compare-cost-track" aria-hidden="true">
                    <span style={{ width: Number.isFinite(ratio) ? `${ratio * 100}%` : "0%" }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="compare-results-footer">
          <p>
            <Info className="size-4 shrink-0" aria-hidden="true" />
            <span>Based on the listed DrinkPure rate of {benchmark} per 20L jar.</span>
          </p>
          <Button asChild variant="onDark" size="sm" className="rounded-full">
            <Link to="/contact">
              Request a Quote
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
