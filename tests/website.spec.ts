import { expect, test } from "@playwright/test";
test("dashboard stays within viewport and demo API stays empty", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("heading", { name: "Market Desk." }),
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
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Search the desk" }).click();
  const dialog = page.getByRole("dialog", { name: "Search the desk" });
  await dialog.getByRole("textbox").fill("Aranya");
  await dialog.getByRole("link", { name: /Aranya Renewables/ }).click();
  await expect(
    page.getByRole("heading", { name: "Aranya Renewables IPO" }),
  ).toBeVisible();
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Live News" })
      .click();
  } else
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Live News" })
      .click();
  await expect(page).toHaveURL("/news");
});
test("IPO filters, research page and browser saves work", async ({ page }) => {
  await page.goto("/ipos");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "SME", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Aranya Renewables" }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Meridian Circuits" }).click();
  await expect(
    page.getByRole("heading", { name: "Business overview" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Subscription tracker" }),
  ).toBeVisible();
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await page.getByRole("button", { name: "Save to this browser" }).click();
  await page.goto("/watchlist");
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
  await page.getByLabel("Importance").selectOption("low");
  await expect(page.getByText("0 events shown")).toBeVisible();
});
test("all ten calculators render and validate IPO and EMI values", async ({
  page,
}) => {
  await page.goto("/calculators");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("group", { name: "Choose calculator" }).getByRole("button"),
  ).toHaveCount(10);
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
  await expect(
    page.getByText(
      "Account access will be available once Supabase Auth is configured.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }).last(),
  ).toBeDisabled();
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Admin workspace unavailable" }),
  ).toBeVisible();
  const r = await page.request.post("/api/jobs/collect");
  expect(r.status()).toBe(503);
});
