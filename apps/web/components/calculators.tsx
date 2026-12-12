"use client";
import { useState } from "react";
import {
  calculate,
  calculatorNames,
  type CalculatorKind,
  type Calculation,
} from "@filing-desk/shared";
import { money } from "@/lib/format";
import { RotateCcw } from "lucide-react";
const formulas: Record<CalculatorKind, string> = {
  sip: "Monthly balance = prior balance × (1 + annual rate ÷ 12) + contribution.",
  stepup:
    "Monthly SIP calculation, with the contribution multiplied by (1 + step-up rate) after each 12 months.",
  lumpsum:
    "Final value = principal × (1 + annual rate) raised to the number of years.",
  compound:
    "Final value = principal × (1 + annual rate ÷ periods per year) raised to the total number of periods.",
  inflation:
    "Future cost = today's cost × (1 + inflation rate) raised to the number of years.",
  cagr: "Annualized return = (ending value ÷ starting value) raised to (1 ÷ years), minus 1.",
  returns:
    "Total return = (ending value + income received − starting value) ÷ starting value. Multiply by 100 for the percentage.",
  emi: "Monthly payment = principal × r ÷ (1 − (1 + r)⁻ⁿ), where r is the monthly rate and n is the number of payments. At zero interest, divide principal by n.",
  ipo: "Application amount = share price × shares per lot × number of lots.",
  brokerage:
    "Total charges = transaction turnover × charge rate + fixed costs and taxes.",
  goal: "Divide the target by the sum of monthly growth factors from month zero to the penultimate month. At zero interest, divide by the number of deposits.",
  retirement:
    "Inflate annual expenses to retirement, then add each annual withdrawal in retirement-date rupees. Each successive term is the previous term × (1 + inflation) ÷ (1 + post-retirement return).",
};
export function Calculators({
  initial,
  price,
  shares,
  lots,
  sample,
}: {
  initial: CalculatorKind;
  price?: string;
  shares?: string;
  lots?: string;
  sample: boolean;
}) {
  const [kind, setKind] = useState<CalculatorKind>(initial);
  const defaults = (k: CalculatorKind): Record<string, string> => ({
    amount:
      k === "ipo"
        ? (price ?? "100")
        : k === "emi"
          ? "1000000"
          : k === "cagr"
            ? "100000"
            : "5000",
    income: "0",
    horizon: "25",
    inflation: "5",
    rate: k === "retirement" ? "6" : "12",
    years: "10",
    target: k === "brokerage" ? "0" : k === "returns" ? "5500" : "1000000",
    step: "10",
    shares: shares ?? "10",
    lots: lots ?? "1",
    frequency: "12",
    charges: "0.1",
  });
  const [inputs, setInputs] = useState(() => defaults(initial));
  const [hover, setHover] = useState(0);
  function switchTool(k: CalculatorKind) {
    if (k === kind) return;
    setInputs(defaults(k));
    setKind(k);
    setHover(0);
    window.history.replaceState(
      null,
      "",
      "?tool=" +
        k +
        (k === "ipo" && price && shares
          ? "&price=" +
            price +
            "&shares=" +
            shares +
            (lots ? "&lots=" + lots : "") +
            (sample ? "&sample=1" : "")
          : ""),
    );
  }
  let result: Calculation | undefined,
    error = "";
  try {
    if (Object.values(inputs).some((v) => v.trim() === ""))
      throw new Error("Complete every input.");
    result = calculate(
      kind,
      Object.fromEntries(
        Object.entries(inputs).map(([k, v]) => [k, Number(v)]),
      ),
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Check your inputs.";
  }
  function field(name: string, title: string, max = 1e10) {
    return (
      <label key={name}>
        {title}
        <input
          type="number"
          min="0"
          max={max}
          step={
            ["years", "shares", "lots", "horizon"].includes(name) ? "1" : "any"
          }
          value={inputs[name]}
          onChange={(e) => setInputs({ ...inputs, [name]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <div className="calculator-layout">
      <div className="pills" role="group" aria-label="Choose calculator">
        {Object.entries(calculatorNames).map(([key, name]) => (
          <button
            className="pill"
            key={key}
            aria-pressed={kind === key}
            onClick={() => switchTool(key as CalculatorKind)}
          >
            {name}
          </button>
        ))}
      </div>
      <section className="panel pad">
        <div className="chart-title">
          <h2>{calculatorNames[kind]}</h2>
          <button className="button" onClick={() => setInputs(defaults(kind))}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        {kind === "ipo" && price && shares && (
          <p className="notice">
            {sample ? "Demo IPO inputs. " : ""}Check the price and lot size
            against the offer document.
          </p>
        )}
        <div className="two-columns">
          <div className="form">
            {kind !== "goal" &&
              field(
                "amount",
                kind === "sip" || kind === "stepup"
                  ? "Monthly contribution (₹)"
                  : kind === "emi"
                    ? "Loan principal (₹)"
                    : kind === "ipo"
                      ? "Price per share (₹)"
                      : kind === "brokerage"
                        ? "Transaction turnover (₹)"
                        : kind === "retirement"
                          ? "Current monthly spending (₹)"
                          : "Starting amount (₹)",
              )}
            {!["ipo", "brokerage", "cagr", "returns"].includes(kind) &&
              field(
                "rate",
                kind === "inflation"
                  ? "Annual inflation (%)"
                  : kind === "retirement"
                    ? "Post-retirement annual return (%)"
                    : "Assumed annual rate (%)",
                100,
              )}
            {!["ipo", "brokerage", "returns"].includes(kind) &&
              field(
                "years",
                kind === "retirement"
                  ? "Years until retirement"
                  : "Duration (years)",
                50,
              )}
            {kind === "returns" && (
              <>
                {field("target", "Ending value (₹)", 1e12)}
                {field("income", "Income received (₹)", 1e12)}
              </>
            )}
            {kind === "retirement" && (
              <>
                {field("inflation", "Annual inflation (%)", 100)}
                {field("horizon", "Years in retirement", 60)}
              </>
            )}
            {kind === "stepup" &&
              field("step", "Annual contribution increase (%)", 100)}
            {["goal", "cagr", "brokerage"].includes(kind) &&
              field(
                "target",
                kind === "goal"
                  ? "Target amount (₹)"
                  : kind === "cagr"
                    ? "Ending amount (₹)"
                    : "Fixed charges and taxes (₹)",
                1e12,
              )}
            {kind === "ipo" && (
              <>
                {field("shares", "Shares per lot", 1e7)}
                {field("lots", "Application lots", 100000)}
              </>
            )}
            {kind === "brokerage" &&
              field("charges", "Combined percentage charges (%)", 100)}
            {kind === "compound" && (
              <label>
                Compounding
                <select
                  value={inputs.frequency}
                  onChange={(e) =>
                    setInputs({ ...inputs, frequency: e.target.value })
                  }
                >
                  {[
                    [1, "Annual"],
                    [2, "Half-yearly"],
                    [4, "Quarterly"],
                    [12, "Monthly"],
                  ].map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="result">
            {error ? (
              <p role="alert">{error}</p>
            ) : (
              result && (
                <>
                  <p>{result.label}</p>
                  <output className="price" aria-live="polite">
                    {["cagr", "returns"].includes(kind)
                      ? result.value.toFixed(2) + "%"
                      : money(result.value)}
                  </output>
                  {["sip", "stepup", "lumpsum", "compound"].includes(kind) && (
                    <p>
                      Contributions {money(result.invested)}
                      <br />
                      Estimated growth {money(result.value - result.invested)}
                    </p>
                  )}
                  {kind === "emi" && (
                    <p>
                      Total interest {money(result.invested)}
                      <br />
                      Total repayment{" "}
                      {money(result.invested + Number(inputs.amount))}
                    </p>
                  )}
                  {kind === "retirement" && (
                    <p>
                      First year’s spending {money(result.invested)}
                      <br />
                      The chart shows how the corpus changes with years in
                      retirement.
                    </p>
                  )}
                  {result.points.length > 0 && (
                    <>
                      <div className="year-plot" aria-hidden="true">
                        {result.points.map((p) => (
                          <div
                            key={p.year}
                            onPointerEnter={() => setHover(p.year)}
                            title={"Year " + p.year + " · " + money(p.value)}
                            style={{
                              height:
                                Math.max(
                                  1,
                                  (100 * p.value) /
                                    Math.max(
                                      1,
                                      ...result!.points.map((v) => v.value),
                                    ),
                                ) + "%",
                            }}
                          />
                        ))}
                      </div>
                      <div className="chart-scale">
                        <span>Year 1</span>
                        <span>Year {result.points.length}</span>
                      </div>
                      {result.points.length > 1 && (
                        <label className="chart-probe">
                          Year{" "}
                          {Math.min(
                            hover || result.points.length,
                            result.points.length,
                          )}{" "}
                          ·{" "}
                          {money(
                            result.points[
                              Math.min(
                                hover || result.points.length,
                                result.points.length,
                              ) - 1
                            ].value,
                          )}
                          <input
                            aria-label="Inspect year"
                            type="range"
                            min="1"
                            max={result.points.length}
                            value={Math.min(
                              hover || result.points.length,
                              result.points.length,
                            )}
                            onChange={(e) => setHover(Number(e.target.value))}
                          />
                        </label>
                      )}
                      <details>
                        <summary>Yearly breakdown</summary>
                        <div
                          className="bars"
                          aria-label={
                            kind === "emi"
                              ? "Loan balance by year"
                              : "Estimated value by year"
                          }
                        >
                          {result.points.map((p) => (
                            <div key={p.year}>
                              <span>Year {p.year}</span>
                              <meter
                                min={0}
                                max={Math.max(
                                  ...result!.points.map((v) => v.value),
                                  1,
                                )}
                                value={p.value}
                              />
                              <span>{money(p.value)}</span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </>
                  )}
                </>
              )
            )}
          </div>
        </div>
        <details className="math-details">
          <summary>Formula and assumptions</summary>
          <p>{formulas[kind]} Rates in formulas use decimal values.</p>
        </details>
        <p className="note">
          {kind === "returns"
            ? "Illustrative, non-annualized return. Include income only once. Assumes no other cash flows."
            : kind === "retirement"
              ? "Illustrative annual withdrawals at the start of each year, with no remaining balance required. Taxes, pensions and unexpected expenses are excluded. Returns are not guaranteed."
              : kind === "brokerage"
                ? "Enter your broker’s current combined percentage charges and fixed charges or taxes for this transaction. Exchange or tax rates are not embedded."
                : kind === "ipo"
                  ? "Price per share × shares per lot × application lots. Check the issue’s minimum application quantity. Fees and taxes are excluded."
                  : kind === "emi"
                    ? "Fixed annual rate with monthly repayments. Fees, insurance, prepayments and lender rounding are excluded."
                    : kind === "cagr"
                      ? "Assumes one initial investment and no intermediate cash flows."
                      : "Assumes a constant rate. Monthly contributions occur at month-end using annual rate ÷ 12. Step-up increases the contribution annually. Taxes and fees are excluded. Estimates are illustrative and returns are not guaranteed."}
        </p>
      </section>
    </div>
  );
}
