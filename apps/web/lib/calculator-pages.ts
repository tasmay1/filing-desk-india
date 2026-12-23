import type { CalculatorKind } from "@filing-desk/shared";

export const calculatorFormulas: Record<CalculatorKind, string> = {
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

export type CalculatorPage = {
  slug: string;
  title: string;
  description: string;
  intro: string;
  /** Inputs for the worked example. The page computes the result with the live calculator. */
  example: { text: string; inputs: Record<string, number>; unit?: "percent" };
  notes: string[];
  related: CalculatorKind[];
};
/** One search-friendly page per calculator. `/calculators?tool=` links keep working. */
export const calculatorPages: Record<CalculatorKind, CalculatorPage> = {
  sip: {
    slug: "sip",
    title: "SIP Calculator: Monthly Investment Returns",
    description: "Estimate what a monthly SIP could grow to at a return you choose. See contributions, growth, a yearly breakdown and the formula.",
    intro: "A systematic investment plan (SIP) invests a fixed amount every month. This calculator compounds each instalment monthly, so earlier instalments have longer to grow than later ones.",
    example: { text: "₹5,000 a month for 10 years at an assumed 12% a year", inputs: { amount: 5000, rate: 12, years: 10 } },
    notes: [
      "The return is your assumption. Mutual fund returns move every year and are not guaranteed.",
      "Instalments are counted at the end of each month. A calculator that counts them at the start shows a slightly higher value.",
      "Expense ratios, exit loads and tax are not deducted.",
    ],
    related: ["stepup", "goal", "lumpsum"],
  },
  stepup: {
    slug: "step-up-sip",
    title: "Step-up SIP Calculator with Yearly Increase",
    description: "See how raising your SIP by a fixed percentage every year changes the estimated corpus, with a yearly breakdown.",
    intro: "A step-up SIP raises the monthly instalment once a year, for example in line with a salary increase. The larger instalments in later years add to the amount invested as well as the growth.",
    example: { text: "₹5,000 a month, raised 10% every year, for 10 years at an assumed 12% a year", inputs: { amount: 5000, rate: 12, years: 10, step: 10 } },
    notes: [
      "The increase applies after every 12 instalments.",
      "Compare the total contribution as well as the final value: a step-up plan invests more money than a flat SIP.",
      "Returns are assumed to be constant and are not guaranteed.",
    ],
    related: ["sip", "goal", "retirement"],
  },
  lumpsum: {
    slug: "lumpsum",
    title: "Lumpsum Calculator: One-time Investment Growth",
    description: "Estimate the future value of a one-time investment with annual compounding, and see its value year by year.",
    intro: "A lump sum is invested once and left to compound. The whole amount earns the assumed return from the first day, unlike a SIP where money is added over time.",
    example: { text: "₹1,00,000 invested for 10 years at an assumed 12% a year", inputs: { amount: 100000, rate: 12, years: 10 } },
    notes: [
      "Growth is compounded once a year. Use the compound interest calculator for quarterly or monthly compounding.",
      "Tax, fees and inflation are not deducted.",
    ],
    related: ["compound", "sip", "cagr"],
  },
  cagr: {
    slug: "cagr",
    title: "CAGR Calculator: Annualised Growth Rate",
    description: "Find the compound annual growth rate between a starting and ending value over any number of years, with the formula.",
    intro: "CAGR is the constant yearly rate that would take a starting value to an ending value. It makes investments held for different periods easier to compare.",
    example: { text: "An investment that grows from ₹1,00,000 to ₹2,00,000 in 5 years", inputs: { amount: 100000, target: 200000, years: 5 }, unit: "percent" },
    notes: [
      "CAGR hides the ups and downs between the two dates.",
      "It fits one investment with no deposits or withdrawals in between. Use XIRR when there are several cash flows.",
    ],
    related: ["returns", "lumpsum", "inflation"],
  },
  compound: {
    slug: "compound-interest",
    title: "Compound Interest Calculator: Monthly to Yearly",
    description: "Calculate compound interest with annual, half-yearly, quarterly or monthly compounding, and see the balance each year.",
    intro: "Compound interest is earned on the original amount and on interest already added. For the same annual rate, more frequent compounding gives a slightly higher final value.",
    example: { text: "₹1,00,000 at 7% a year for 5 years, compounded quarterly", inputs: { amount: 100000, rate: 7, years: 5, frequency: 4 } },
    notes: [
      "Check how often your bank or issuer compounds interest and pick the same frequency.",
      "Tax on interest is not deducted.",
    ],
    related: ["lumpsum", "inflation", "emi"],
  },
  inflation: {
    slug: "inflation",
    title: "Inflation Calculator: Future Cost in Rupees",
    description: "Estimate what today's expense could cost in future at an inflation rate you choose.",
    intro: "Inflation raises the amount of money needed to buy the same things. This calculator projects today's cost forward at a constant yearly rate.",
    example: { text: "An expense of ₹50,000 today, after 10 years at an assumed 6% inflation", inputs: { amount: 50000, rate: 6, years: 10 } },
    notes: [
      "The rate is your assumption, not a forecast.",
      "Education, healthcare and rent can rise at a different pace from headline consumer inflation.",
    ],
    related: ["retirement", "goal", "cagr"],
  },
  emi: {
    slug: "emi",
    title: "EMI Calculator: Loan Instalment and Interest",
    description: "Calculate the monthly EMI, total interest and total repayment on a home, car or personal loan, with the balance each year.",
    intro: "An equated monthly instalment (EMI) repays interest and principal together. Early instalments are mostly interest; the principal share rises as the balance falls.",
    example: { text: "A ₹10,00,000 loan at 9% a year for 10 years", inputs: { amount: 1000000, rate: 9, years: 10 } },
    notes: [
      "A longer tenure lowers the EMI but raises total interest.",
      "The rate is treated as fixed. On a floating-rate loan the EMI or tenure can change.",
      "Processing fees, insurance and prepayments are not included.",
    ],
    related: ["compound", "goal", "inflation"],
  },
  ipo: {
    slug: "ipo-lot-cost",
    title: "IPO Lot Size Calculator: Application Amount",
    description: "Work out the IPO application amount from the price, shares per lot and number of lots you want to apply for.",
    intro: "An IPO application is made in lots. Multiply the price per share by the shares in a lot and the number of lots to get the amount to be blocked for the application.",
    example: { text: "One lot of 105 shares at ₹142 a share", inputs: { amount: 142, shares: 105, lots: 1 } },
    notes: [
      "Use the upper end of the price band to see the highest amount for that number of lots.",
      "Some issues require more than one lot. Check the minimum application in the offer document.",
      "The amount does not indicate the chance of allotment.",
    ],
    related: ["brokerage", "returns", "cagr"],
  },
  brokerage: {
    slug: "brokerage",
    title: "Brokerage Calculator: Total Trading Charges",
    description: "Add percentage charges and fixed costs to estimate the total charges on a share transaction.",
    intro: "The cost of a trade is more than the broker's fee. Enter the combined percentage charges and any fixed amounts from your broker's current rate card to estimate the total.",
    example: { text: "₹1,00,000 of turnover at 0.1% combined charges plus ₹20 in fixed costs", inputs: { amount: 100000, charges: 0.1, target: 20 } },
    notes: [
      "Rates are not built in because brokers, exchanges and the government revise them.",
      "Calculate the buy and sell sides separately if their charges differ.",
    ],
    related: ["returns", "ipo", "cagr"],
  },
  goal: {
    slug: "goal-sip",
    title: "Goal SIP Calculator: Monthly Amount for a Target",
    description: "Find the monthly investment needed to reach a target amount by a chosen year at an assumed return.",
    intro: "This works a SIP backwards. Set the amount you need and the years you have, and it returns the monthly investment required at the return you assume.",
    example: { text: "A target of ₹10,00,000 in 10 years at an assumed 12% a year", inputs: { target: 1000000, rate: 12, years: 10 } },
    notes: [
      "Raise the target for inflation first if the goal is priced in today's rupees.",
      "Try a lower return as well, to see how much more you would need to invest.",
    ],
    related: ["sip", "inflation", "retirement"],
  },
  returns: {
    slug: "total-return",
    title: "Total Return Calculator with Dividends",
    description: "Calculate the holding-period return on an investment, including dividends or interest received.",
    intro: "Total return combines the change in value with income such as dividends or interest. It shows the whole gain or loss over the holding period.",
    example: { text: "An investment of ₹5,000 now worth ₹5,500, with ₹100 in dividends", inputs: { amount: 5000, target: 5500, income: 100 }, unit: "percent" },
    notes: [
      "The result is not annualised. Use CAGR to compare investments held for different periods.",
      "Leave out dividends that were reinvested and already form part of the ending value.",
    ],
    related: ["cagr", "brokerage", "lumpsum"],
  },
  retirement: {
    slug: "retirement",
    title: "Retirement Calculator: Corpus Needed in India",
    description: "Estimate the corpus needed at retirement from today's monthly spending, inflation and years in retirement.",
    intro: "The calculator raises today's spending to its cost at retirement, then adds up the yearly withdrawals needed, allowing for inflation and the return on the remaining corpus.",
    example: { text: "₹50,000 a month today, retiring in 20 years, for 25 years, with 6% inflation and an assumed 7% return", inputs: { amount: 50000, years: 20, horizon: 25, inflation: 6, rate: 7 } },
    notes: [
      "The corpus is assumed to run down to zero at the end of the period.",
      "Pensions, tax, medical emergencies and existing savings are not included.",
      "Small changes in inflation or return move the result a lot, so test several values.",
    ],
    related: ["goal", "stepup", "inflation"],
  },
};
export const calculatorPath = (kind: CalculatorKind) =>
  "/calculators/" + calculatorPages[kind].slug;
export const calculatorBySlug = (slug: string) =>
  (Object.keys(calculatorPages) as CalculatorKind[]).find((k) => calculatorPages[k].slug === slug);
