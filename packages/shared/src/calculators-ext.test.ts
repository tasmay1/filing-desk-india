import { test } from "node:test";
import { strict as assert } from "node:assert";
import { calculateExtended, EXT_CALCULATORS } from "./calculators-ext.ts";

test("all extended calculators produce finite outputs with default inputs", () => {
  for (const meta of EXT_CALCULATORS) {
    const params = Object.fromEntries(
      meta.fields.map((f) => [f.key, f.defaultValue]),
    );
    const out = calculateExtended(meta.id, params);
    assert.ok(Number.isFinite(out.primaryValue), `${meta.id} primaryValue`);
    assert.ok(out.formula.length > 0, `${meta.id} formula`);
    assert.ok(out.assumptions.length > 0, `${meta.id} assumptions`);
    assert.ok(out.limitations.length > 0, `${meta.id} limitations`);
  }
});

test("SWP zero-return preserves exact arithmetic and handles depletion", () => {
  const res = calculateExtended("swp", {
    corpus: 120000,
    withdrawal: 10000,
    rate: 0,
    years: 1,
  });
  assert.equal(res.primaryValue, 0);

  const depleted = calculateExtended("swp", {
    corpus: 50000,
    withdrawal: 10000,
    rate: 0,
    years: 1,
  });
  assert.equal(depleted.primaryValue, 0);
});

test("Real return Fisher equation handles negative real rates and zero inflation", () => {
  const zeroInf = calculateExtended("real-return", {
    nominal: 10,
    inflation: 0,
    principal: 1000,
    years: 1,
  });
  assert.ok(Math.abs(zeroInf.primaryValue - 10) < 1e-9);

  const negReal = calculateExtended("real-return", {
    nominal: 4,
    inflation: 8,
    principal: 1000,
    years: 1,
  });
  assert.ok(negReal.primaryValue < 0);
});

test("Position sizing and risk-reward enforce non-zero stop distance", () => {
  const ps = calculateExtended("position-sizing", {
    capital: 500000,
    riskPct: 1,
    entry: 500,
    stopLoss: 475,
  });
  assert.equal(ps.primaryValue, 200);

  assert.throws(() =>
    calculateExtended("risk-reward", { entry: 100, stopLoss: 100, target: 120 }),
  );
});

test("Valuation Lab: Graham Number, DCF, WACC, CAPM, DDM edge cases", () => {
  const gn = calculateExtended("graham-number", {
    eps: 20,
    bvps: 80,
    marketPrice: 150,
  });
  // sqrt(22.5 * 20 * 80) = sqrt(36000) = 189.7366596...
  assert.ok(Math.abs(gn.primaryValue - Math.sqrt(36000)) < 1e-6);

  assert.throws(() =>
    calculateExtended("dcf", {
      fcf: 100,
      growth: 10,
      wacc: 4,
      terminalGrowth: 5,
      sharesCr: 10,
    }),
  );

  assert.throws(() =>
    calculateExtended("ddm", { d0: 10, growth: 12, costOfEquity: 10 }),
  );

  const capm = calculateExtended("capm", { rf: 7, beta: 1.2, rm: 12 });
  assert.ok(Math.abs(capm.primaryValue - 13) < 1e-9);
});

test("Fixed income: bond price at par equals face when coupon == YTM and YTM inverts price", () => {
  const par = calculateExtended("bond-price", {
    face: 1000,
    couponRate: 8,
    ytm: 8,
    years: 5,
    freq: 2,
  });
  assert.ok(Math.abs(par.primaryValue - 1000) < 1e-6);

  const solvedYtm = calculateExtended("ytm", {
    face: 1000,
    couponRate: 8,
    price: 1000,
    years: 5,
    freq: 2,
  });
  assert.ok(Math.abs(solvedYtm.primaryValue - 8) < 1e-4);

  const mod = calculateExtended("modified-duration", {
    macaulay: 6.24,
    ytm: 8,
    freq: 2,
    bpsShock: 100,
  });
  assert.ok(Math.abs(mod.primaryValue - 6) < 1e-6);
});

test("FD & RD zero-interest edge cases preserve principal", () => {
  const fd = calculateExtended("fd", {
    principal: 100000,
    rate: 0,
    years: 3,
    freq: 4,
  });
  assert.equal(fd.primaryValue, 100000);

  const rd = calculateExtended("rd", { monthly: 5000, rate: 0, months: 12 });
  assert.equal(rd.primaryValue, 60000);
});
