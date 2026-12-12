"use client";
import { useState } from "react";
import {
  calculate,
  calculatorNames,
  type CalculatorKind,
  type Calculation,
} from "@filing-desk/shared";
import { money } from "@/lib/format";
export function Calculators() {
  const [kind, setKind] = useState<CalculatorKind>("sip");
  const [inputs, setInputs] = useState<Record<string, string>>({
    amount: "5000",
    rate: "12",
    years: "10",
    target: "1000000",
    step: "10",
    shares: "65",
    frequency: "12",
    charges: "0.1",
  });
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
          step={["years", "shares"].includes(name) ? "1" : "any"}
          value={inputs[name]}
          onChange={(e) => setInputs({ ...inputs, [name]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <div className="stack">
      <div className="pills" role="group" aria-label="Choose calculator">
        {Object.entries(calculatorNames).map(([key, name]) => (
          <button
            className="pill"
            key={key}
            aria-pressed={kind === key}
            onClick={() => setKind(key as CalculatorKind)}
          >
            {name}
          </button>
        ))}
      </div>
      <section className="panel pad">
        <h2>{calculatorNames[kind]}</h2>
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
                        : "Starting amount (₹)",
              )}
            {!["ipo", "brokerage", "cagr"].includes(kind) &&
              field(
                "rate",
                kind === "inflation"
                  ? "Annual inflation (%)"
                  : "Assumed annual rate (%)",
                100,
              )}
            {!["ipo", "brokerage"].includes(kind) &&
              field("years", "Duration (years)", 50)}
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
            {kind === "ipo" && field("shares", "Shares per lot", 1e7)}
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
                    {kind === "cagr"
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
                  {result.points.length > 0 && (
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
                  )}
                </>
              )
            )}
          </div>
        </div>
        <p className="note">
          {kind === "brokerage"
            ? "Enter your broker’s current combined percentage charges and fixed charges or taxes for this transaction. Exchange or tax rates are not embedded."
            : kind === "ipo"
              ? "Price per share × shares per lot. Use the upper price band for an application estimate. Fees and taxes are excluded."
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
