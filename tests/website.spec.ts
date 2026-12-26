import { expect, test } from "@playwright/test";
test("dashboard stays within viewport and demo API stays empty", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("heading", { name: "Filing Desk India" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Illustrative headlines and figures. No live financial data.",
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  await page.getByRole("button", { name: "Dismiss breaking banner" }).click();
  await expect(page.getByText("Breaking desk", { exact: true })).toHaveCount(0);
  const r = await page.request.get("/api/v1/desk");
  expect(r.ok()).toBe(true);
  expect((await r.json()).state).toBe("unconfigured");
  expect((await r.json()).news).toEqual([]);
});
test("search, persistent theme and mobile navigation work together", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Search the desk" }).click();
  const dialog = page.getByRole("dialog", { name: "Search the desk" });
  await dialog.getByRole("textbox").fill("Aranya");
  await dialog
    .getByRole("link", { name: /Aranya Renewables Demo IPO/ })
    .click();
  await expect(
    page.getByRole("heading", { name: "Aranya Renewables IPO", level: 1, exact: true }),
  ).toBeVisible();
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "News", exact: true })
      .click();
  } else
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "News", exact: true })
      .click();
  await expect(page).toHaveURL("/news");
});
test("IPO filters, research page and browser saves work", async ({ page }) => {
  await page.goto("/ipos");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  // Tabs: Open is the default; Upcoming holds the SME demo issue.
  await expect(page.getByRole("link", { name: "Meridian Circuits" })).toHaveCount(0);
  await page.getByRole("button", { name: /^Upcoming/ }).click();
  await page.getByRole("button", { name: "SME", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Aranya Renewables" }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Meridian Circuits" }).click();
  await expect(
    page.getByRole("heading", { name: "Business overview" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Meridian Circuits IPO subscription", level: 2 }),
  ).toBeVisible();
  // Without figures the page says so once and leaves out the empty history section.
  await expect(page.getByText("Subscription figures are not available yet.")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Subscription history", level: 2 }),
  ).toHaveCount(0);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await page.getByRole("button", { name: "Save to this browser" }).click();
  await page.goto("/watchlist");
  await page.waitForSelector("html[data-ready]");
  await expect(
    page.getByRole("link", { name: "Meridian Circuits", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Company symbol").fill("EXAMPLE");
  await page.getByRole("button", { name: "Add company" }).click();
  await expect(
    page.getByRole("link", { name: "EXAMPLE", exact: true }),
  ).toBeVisible();
});
test("calendar day links, filters and reminder export work", async ({
  page,
}) => {
  await page.goto("/calendar?date=2026-12-16");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("heading", { name: "16 Dec 2026" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "US Federal Reserve briefing" })
    .click();
  await expect(
    page.getByRole("heading", { name: "US Federal Reserve briefing" }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download reminder (.ics)" }).click();
  expect((await download).suggestedFilename()).toBe("filing-desk-event.ics");
  // Phones keep extra filters behind one button.
  const filters = page.getByRole("button", { name: "Filters", exact: true });
  if (await filters.isVisible()) await filters.click();
  await page.getByLabel("Importance").selectOption("low");
  await expect(page.getByText("0 events shown")).toBeVisible();
});
test("all twelve calculators render and validate IPO and EMI values", async ({
  page,
}) => {
  await page.goto("/calculators");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("group", { name: "Choose calculator" }).getByRole("button"),
  ).toHaveCount(12);
  await page
    .getByRole("button", { name: "IPO minimum investment", exact: true })
    .click();
  await page.getByLabel("Price per share (₹)").fill("108.5");
  await page.getByLabel("Shares per lot").fill("1200");
  await expect(page.getByRole("status")).toHaveText("₹1,30,200.00");
  await page.getByLabel("Shares per lot").fill("1.5");
  await expect(
    page.getByRole("alert").filter({ hasText: "Enter a positive price" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "EMI", exact: true }).click();
  await page.getByLabel("Loan principal (₹)").fill("120000");
  await page.getByLabel("Assumed annual rate (%)").fill("0");
  await page.getByLabel("Duration (years)").fill("1");
  await expect(page.getByRole("status")).toHaveText("₹10,000.00");
});
test("news and filings filters expose relevant content", async ({ page }) => {
  await page.goto("/news");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByLabel("Search news").fill("bond yields");
  await expect(
    page.getByRole("heading", { name: /Global cues/ }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /RBI policy/ })).toHaveCount(
    0,
  );
  await page
    .getByRole("heading", { name: /Global cues/ })
    .getByRole("link")
    .click();
  await expect(
    page.getByRole("heading", { name: "What happened" }),
  ).toBeVisible();
  await page.goto("/filings?company=Meridian");
  await page.waitForSelector("html[data-ready]");
  await expect(
    page.getByRole("heading", {
      name: "Board approves capital expenditure plan",
    }),
  ).toBeVisible();
  await page.getByLabel("All sectors").selectOption("Energy");
  await expect(
    page.getByRole("heading", { name: "No matching filings" }),
  ).toBeVisible();
});
test("account and scheduler fail closed without service configuration", async ({
  page,
}) => {
  await page.goto("/profile");
  await page.waitForSelector("html[data-ready]");
  await expect(
    page.getByText(
      "Account access will be available once Supabase Auth is configured.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }).last(),
  ).toBeDisabled();
  await page.goto("/admin");
  await page.waitForSelector("html[data-ready]");
  await expect(
    page.getByRole("heading", { name: "Admin workspace unavailable" }),
  ).toBeVisible();
  const r = await page.request.post("/api/jobs/collect");
  expect(r.status()).toBe(503);
});
test("lead controls, bookmarks and search connect research sections", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Next story" }).click();
  await expect(page.locator(".hero h2")).toContainText("small-cap");
  await page.getByRole("button", { name: "Previous story" }).click();
  await expect(page.locator(".hero h2")).toContainText("next RBI");
  await page.getByRole("button", { name: "Search the desk" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox").fill("capital expenditure");
  await dialog.getByRole("link", { name: /Board approves/ }).click();
  await expect(
    page.getByRole("heading", { name: "Disclosure summary" }),
  ).toBeVisible();
  await expect(page.getByLabel("Company symbol")).toHaveValue("MERIDIAN");
  await page.getByRole("button", { name: "Add company" }).click();
  await page.getByRole("link", { name: "Open watchlist" }).click();
  await expect(
    page.getByRole("link", { name: "MERIDIAN", exact: true }),
  ).toBeVisible();
});
test("compare offers, estimate a lot and reset invalid fields between calculators", async ({
  page,
}) => {
  await page.goto("/ipos");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("group", { name: "Issue status" }).getByRole("button", { name: /^All/ }).click();
  await page.getByLabel("Compare Aranya Renewables").check();
  await page.getByLabel("Compare Meridian Circuits").check();
  await expect(
    page.getByRole("region", { name: "Selected IPOs" }),
  ).toContainText("₹14,950");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page
    .getByRole("link", { name: "Aranya Renewables", exact: true })
    .click();
  await page.getByRole("link", { name: "Calculate lot cost" }).click();
  await expect(page.getByLabel("Shares per lot")).toHaveValue("65");
  await expect(page.getByRole("status")).toHaveText("₹14,950.00");
  await page.getByLabel("Shares per lot").fill("");
  await page.getByRole("button", { name: "Brokerage and charges" }).click();
  await expect(page.getByRole("status")).toHaveText("₹5.00");
});
test("ticker opens correct chart and keyboard inspection respects timeframe", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await page
    .getByRole("region", { name: "Market snapshot" })
    .getByRole("link", { name: /India VIX/ })
    .click();
  await expect(page.getByRole("heading", { name: "India VIX" })).toBeVisible();
  await page.getByRole("button", { name: "30m" }).click();
  const plot = page.getByRole("slider");
  await expect(plot).toHaveAttribute("aria-valuemax", "16");
  await plot.press("Home");
  await expect(plot).toHaveAttribute("aria-valuenow", "1");
  await plot.press("ArrowRight");
  await expect(plot).toHaveAttribute("aria-valuenow", "2");
  await page.getByLabel("Find instrument").fill("gold");
  await page.getByRole("button", { name: /Gold/ }).click();
  await expect(page.getByRole("heading", { name: "Gold" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Gold" })).toBeVisible();
});
test("search deep links to the selected event and labels calendar exports", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog").getByRole("textbox");
  await search.fill("India CPI");
  await search.press("Enter");
  await expect(
    page.getByRole("heading", { name: "India CPI inflation release" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Add to Google Calendar" }),
  ).toHaveAttribute("href", /DEMO/);
  await page.getByRole("button", { name: "Month", exact: true }).click();
  await page.getByLabel("Search events in view").fill("allotment");
  await expect(
    page.getByRole("button", { name: "Meridian Circuits allotment" }),
  ).toBeVisible();
});
test("browser interests persist and filter the reader's feed", async ({
  page,
}) => {
  await page.goto("/profile");
  await page.waitForSelector("html[data-ready]");
  await page.getByRole("button", { name: "Economy" }).click();
  await page.getByRole("link", { name: "View my news" }).click();
  await expect(
    page.getByRole("button", { name: "My interests" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".stories .entry")).toHaveCount(2);
  await page.reload();
  await expect(page.locator(".stories .entry")).toHaveCount(2);
  await page.getByRole("button", { name: "All stories" }).click();
  await expect(page.locator(".stories .entry")).toHaveCount(8);
});

test("multi-lot applications and private route controls", async ({
  page,
  request,
}) => {
  await page.goto("/calculators?tool=ipo&price=108.50&shares=1200&lots=2");
  await expect(page.getByLabel("Application lots")).toHaveValue("2");
  await expect(page.getByText(/2,60,400/).first()).toBeVisible();
  const res = await request.get("/profile");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  expect(
    (await request.post("/api/payments/subscription?action=monthly")).status(),
  ).toBe(404);
  expect((await request.post("/api/payments/webhook")).status()).toBe(404);
  expect((await request.get("/api/health")).status()).toBe(200);
});

test("display density, responsive viewports, and new terminal sections work cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Display density lives in the laptop header; phones keep a shorter header.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await page.getByRole("button", { name: "Display preferences" }).click();
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-density", "compact");

  for (const width of [360, 390, 768, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBe(false);
  }

  for (const route of [
    "/my-desk",
    "/morning-desk",
    "/companies",
    "/dictionary",
    "/portfolio",
    "/updates",
    "/valuation-lab",
    "/android",
  ]) {
    const res = await page.goto(route);
    expect(res?.ok(), `route ${route} failed`).toBe(true);
    await page.waitForSelector("html[data-ready]");
  }

  await page.goto("/valuation-lab");
  await page.getByRole("button", { name: "Graham Number" }).click();
  await expect(page.getByText(/Graham Number \(Defensive Ceiling\)/)).toBeVisible();

  await page.goto("/dictionary");
  await page.getByLabel("Search financial dictionary").fill("WACC");
  await expect(page.getByRole("heading", { name: /Discounted Cash Flow/ })).toBeVisible();

  expect(errors).toEqual([]);
});

test("bottom navigation keeps the economic calendar one tap away on phones", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Quick navigation" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveText(["Home", "Markets", "News", "IPOs", "Calendar", "My Desk"]);
    for (const link of await nav.getByRole("link").all()) {
      const box = (await link.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const nav = page.getByRole("navigation", { name: "Quick navigation" });
  await nav.getByRole("link", { name: "Calendar" }).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await expect(nav.getByRole("link", { name: "Calendar" })).toHaveAttribute("aria-current", "page");
});

test("phone calendar shows events first with filters behind one button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/calendar");
  await page.waitForSelector("html[data-ready]");
  await expect(page.getByText("High importance")).toBeVisible();
  await expect(page.getByLabel("Importance")).toBeHidden();
  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByLabel("Importance")).toBeVisible();
  await page.getByLabel("Importance").selectOption("low");
  await page.getByRole("button", { name: "Hide filters" }).click();
  await expect(page.getByLabel("Importance")).toBeHidden();
});

test("site opens in light mode even on dark-mode devices, and dark is the reader's choice", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Display preferences" }).click();
  await page.getByRole("button", { name: "System", exact: true }).click();
  await page.reload();
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme-mode", "system");
  await page.getByRole("button", { name: "Display preferences" }).click();
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await context.close();
});

test("a company page holds news, results, annual reports, filings and investor links", async ({ page }) => {
  await page.goto("/companies?q=SBI");
  await expect(page.getByRole("link", { name: /State Bank of India/ })).toBeVisible();

  await page.goto("/companies/RELIANCE");
  await expect(page).toHaveURL(/\/companies\/reliance-industries$/);
  const jump = page.getByRole("navigation", { name: "On this page" });
  for (const [name, id] of [
    ["Quarterly results", "results"],
    ["Annual reports", "annual-reports"],
    ["Investor relations", "investor-relations"],
  ]) {
    await jump.getByRole("link", { name }).click();
    await expect(page.locator("#" + id)).toBeInViewport();
  }
  await expect(
    page.locator("#annual-reports").getByRole("link", { name: /All annual reports/ }),
  ).toHaveAttribute("href", /^https:\/\/www\.ril\.com\//);

  // A company without a profile still groups its own filings.
  await page.goto("/companies/aranya-renewables");
  await expect(page.locator("#results").getByRole("link")).toHaveCount(1);
  await expect(page.locator("#investor-relations")).toHaveCount(0);
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
  ).toBe(false);
});

test("every listed company has a page, found by letter or search", async ({ page }) => {
  await page.goto("/companies?letter=Z");
  await page.getByRole("link", { name: /Zee Entertainment/ }).click();
  await expect(page).toHaveURL(/\/companies\/zee-entertainment-enterprises$/);
  await expect(page.locator("#details")).toContainText("Mumbai");
  await expect(page.getByText(/Nothing published about Zee/)).toBeVisible();

  await page.goto("/companies?letter=S&page=2");
  await expect(page.getByText(/Page 2 of/)).toBeVisible();
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
    ).toBe(false);
  }
});

test("a company page lists each report by quarter and year", async ({ page }) => {
  await page.goto("/companies/wipro");
  await expect(page.getByRole("link", { name: /Q2 FY2026-27 results/ })).toHaveAttribute("href", /^https:\/\/www\.wipro\.com\/.+\.pdf$/);
  await expect(page.getByRole("link", { name: /FY2025-26 annual report/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Q1 FY2024-25 transcript/ })).toBeHidden();
  await page.getByText("Earlier quarters").click();
  await expect(page.getByRole("link", { name: /Q1 FY2024-25 transcript/ })).toBeVisible();
});

test("a company page shows key numbers, what it does and similar companies", async ({ page }) => {
  await page.goto("/companies/hdfc-bank");
  const numbers = page.locator("#key-numbers");
  await expect(numbers.getByRole("rowheader", { name: "Net profit" })).toBeVisible();
  await expect(numbers.getByRole("link", { name: "Q2 FY2026-27" })).toHaveAttribute("href", /^https:\/\/www\.sec\.gov\//);
  await page.setViewportSize({ width: 360, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  await page.getByRole("region", { name: "Similar companies" }).getByRole("link", { name: /ICICI Bank/ }).click();
  await expect(page).toHaveURL(/\/companies\/icici-bank$/);
});
