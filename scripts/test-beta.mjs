// Default: loopback production bundle against the real read-only data API.
// BETA_URL: exercise the hosted application anonymously without sending secrets.
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "@playwright/test";

const remote = !!process.env.BETA_URL;
const origin = process.env.BETA_URL || "http://127.0.0.1:3219";
if (remote) assert.ok(/^https:\/\/[\w.-]+$/.test(origin));
const sentinel = randomBytes(32).toString("hex");
const secret = randomBytes(32).toString("hex");
const env = {
  ...process.env,
  PORT: "3219",
  DEPLOYMENT_STAGE: "beta",
  NEXT_PUBLIC_SITE_URL: "https://beta.example.invalid",
  // Cloudflare public test widget for the loopback browser only.
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
  RELEASE_APPROVED: "false",
  REGISTRATION_ENABLED: "false",
  FILING_DESK_DEMO: "false",
  AUTH_GOOGLE_ENABLED: "false",
  COLLECTION_ENABLED: "false",
  BOARD_RSS_ENABLED: "false",
  AI_ENABLED: "false",
  RAZORPAY_TEST_ENABLED: "false",
  IPO_SUBSCRIPTIONS_ENABLED: "false",
  SOURCE_ARCHIVE_PATH: "",
  SUPABASE_SERVICE_ROLE_KEY: sentinel,
  CRON_SECRET: secret,
};
delete env.STAGING_PASSWORD;
const request = (path, options = {}) =>
  fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
    ...options,
  });
function inspect(text, path) {
  assert.ok(
    !text.includes(sentinel) && !text.includes(secret),
    "Server value exposed on " + path,
  );
  assert.ok(
    !/sb_secret_|SUPABASE_SERVICE_ROLE_KEY|CRON_SECRET|STAGING_PASSWORD|RAZORPAY_KEY_SECRET|GEMINI_API_KEY/.test(
      text,
    ),
    "Privileged value on " + path,
  );
}
let server, browser;
try {
  if (!remote) {
    for (const unsafe of [
      { RELEASE_APPROVED: "true" },
      { REGISTRATION_ENABLED: "true" },
      { DEPLOYMENT_STAGE: "unknown" },
      { DEPLOYMENT_STAGE: "staging" },
      { DEPLOYMENT_STAGE: "production" },
      { COLLECTION_ENABLED: "true" },
    ]) {
      assert.throws(
        () =>
          execFileSync(process.execPath, ["scripts/preflight.mjs"], {
            env: { ...env, ...unsafe },
            stdio: "ignore",
          }),
        "Unsafe launch accepted",
      );
    }
    execFileSync(process.execPath, ["scripts/preflight.mjs"], {
      env,
      stdio: "inherit",
    });
    server = spawn(
      process.execPath,
      [resolve("node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1"],
      { cwd: "apps/web", stdio: "inherit", env },
    );
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw Error("Beta process stopped");
      try {
        if ((await request("/api/health")).ok) break;
      } catch {}
      await sleep(300);
    }
  }
  const health = await (await request("/api/health")).json();
  assert.equal(health.stage, "beta");
  assert.equal(health.status, "ok");
  const paths = [
    "/research",
    "/policies/corrections",
    "/",
    "/news",
    "/ipos",
    "/calendar",
    "/markets",
    "/calculators",
    "/filings",
    "/profile",
    "/watchlist",
    "/premium",
    "/policies/contact",
    "/policies/privacy",
    "/policies/disclaimer",
    "/policies/editorial",
  ];
  async function check(path) {
    const res = await request(path);
    assert.equal(res.status, 200, path);
    assert.ok(!res.headers.has("www-authenticate"), path);
    assert.match(res.headers.get("x-robots-tag") || "", /noindex/, path);
    assert.match(
      res.headers.get("content-security-policy") || "",
      /nonce-/,
      path,
    );
    const body = await res.text();
    inspect(body, path);
    if (path === "/" || path === "/ipos")
      assert.doesNotMatch(body, /Editorial reference|\/ipos\/snapshot-|Reported, not officially verified/i);
    assert.ok(
      body.includes('aria-label="Filing Desk India home"') &&
        !body.includes('class="beta-label"'),
      "Unexpected branding " + path,
    );
    assert.ok(
      /<meta name="robots" content="noindex, nofollow"/.test(body),
      "Indexing " + path,
    );
    assert.ok(
      !/Demo data|Download project files|Aranya Renewables|Meridian Circuits|Local integration test/.test(
        body,
      ),
      path,
    );
    if (path === "/profile") {
      assert.ok(
        body.includes("Registration is closed") &&
          !body.includes("Create account"),
      );
      assert.ok(body.includes("cf-turnstile"));
    }
  }
  for (let i = 0; i < paths.length; i += 3)
    await Promise.all(paths.slice(i, i + 3).map(check));
  console.log(
    "PASS",
    paths.length,
    "public pages, no Basic challenge, brand, noindex, nonce, registration UI",
  );
  for (const path of [
    "/account",
    "/admin",
    "/admin/settings",
    "/admin/content/news",
  ]) {
    const res = await request(path);
    assert.equal(res.status, 307, path);
    assert.equal(
      new URL(res.headers.get("location"), origin).pathname,
      "/profile",
    );
    assert.match(res.headers.get("x-robots-tag") || "", /noindex/);
  }
  for (const path of [
    "/download",
    "/filing-desk-india-source.zip",
    "/news/not-a-published-record",
    "/ipos/not-a-reviewed-record",
    "/ipos/snapshot-oravel-stays-oyo",
    "/companies/not-a-public-company",
  ])
    assert.equal((await request(path)).status, 404, path);
  for (const path of ["/api/payments/webhook", "/api/payments/subscription"])
    assert.equal((await request(path, { method: "POST" })).status, 404, path);
  const job = "/api/jobs/collect";
  assert.equal((await request(job, { method: "POST" })).status, 401);
  if (!remote) {
    const result = await request(job, {
      method: "POST",
      headers: { authorization: "Bearer " + secret },
    });
    assert.equal((await result.json()).state, "paused");
  }
  const api = await request("/api/v1/desk");
  assert.equal(api.status, 200);
  const json = await api.text();
  inspect(json, "Data API");
  const desk = JSON.parse(json);
  assert.equal(desk.state, "available");
  assert.ok(desk.news.every((x) => x.status === "published"));
  assert.ok(desk.ipos.every((x) => x.verified_at));
  const names = new Set([
    ...desk.news.flatMap((a) => a.companies),
    ...desk.filings.map((f) => f.company_name),
    ...desk.ipos.map((i) => i.company_name),
  ]);
  for (const name of [...names].filter(Boolean).slice(0, 6)) {
    await check("/companies/" + encodeURIComponent(name.trim().toLowerCase()));
  }
  const firstStory = desk.news[0];
  if (firstStory) await check("/news/" + firstStory.slug);
  assert.match(
    await (await request("/robots.txt")).text(),
    /^Disallow: \/\s*$/m,
  );
  assert.ok(!(await (await request("/sitemap.xml")).text()).includes("<loc>"));
  console.log(
    "PASS private routes, archive denial, billing, scheduler, connected data API, robots and sitemap",
  );
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  });
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    const errors = [],
      scripts = [];
    page.on("pageerror", (e) => errors.push(e.name));
    page.on("response", (r) => {
      if (
        r.url().startsWith(origin + "/_next/static/") &&
        r.request().resourceType() === "script"
      )
        scripts.push(
          r
            .text()
            .then((body) => inspect(body, "client script"))
            .catch(() => errors.push("script check")),
        );
    });
    const vendorRequests = [];
    await page.route(/https?:\/\/[^/]*tradingview[^/]*\//i, (route) => {
      vendorRequests.push(route.request().url());
      return route.abort();
    });
    const result = await page.goto(origin, { waitUntil: "domcontentloaded" });
    assert.equal(result.status(), 200);
    await page.waitForSelector("html[data-ready]");
    await page
      .locator('header a[aria-label="Filing Desk India home"]')
      .waitFor();
    assert.equal(await page.title(), "Filing Desk India");
    if (desk.ipos.slice(0, 4).some((i) => i.source?.name === "The IPO List (theipolist.in)")) {
      await page.locator('[aria-label="IPO Tracker"] a[href="https://theipolist.in/ipo-data"]').waitFor();
    }
    const launchLabels = /\b(?:beta|staging|preview|under development)\b/i;
    assert.doesNotMatch(await page.locator("body").innerText(), launchLabels);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.getByRole("button", { name: "Search the desk" }).click();
    const dialog = page.getByRole("dialog", { name: "Search the desk" });
    await dialog.getByRole("textbox").fill("Calculators");
    await dialog
      .getByRole("link", { name: /Calculators/ })
      .first()
      .click();
    await page.waitForURL("**/calculators");
    for (const path of ["/markets", ...(names.has("MTNL") ? ["/companies/mtnl"] : [])]) {
      await page.goto(origin + path, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("html[data-ready]");
      assert.equal(
        await page.locator(".market-embed,iframe[srcdoc],iframe[src*='tradingview']").count(),
        0,
      );
      assert.doesNotMatch(await page.locator("body").innerText(), launchLabels);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
    }
    assert.deepEqual(vendorRequests, []);
    await page.goto(origin + "/research", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("html[data-ready]");
    await page.getByRole("button", { name: "CPI", exact: true }).click();
    await page.getByRole("heading", { name: "Source matches" }).waitFor();
    await page.locator('a[href="https://www.bls.gov/cpi/"]').first().waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.getByLabel("Research question").fill("Should I buy an IPO?");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByText(/cannot recommend investments/).waitFor();
    await page.goto(origin + "/profile", { waitUntil: "domcontentloaded" });
    // The profile is a new document. Its server HTML appears before React
    // attaches click handlers on a cold network connection.
    await page.waitForSelector("html[data-ready]");
    await page.getByText(/Registration is closed/).waitFor();
    assert.equal(
      await page.getByRole("button", { name: "Create account" }).count(),
      0,
    );
    await page.getByRole("button", { name: "Forgot password" }).click();
    await page.getByRole("button", { name: "Send recovery link" }).waitFor();
    await page.waitForFunction(
      () => !!navigator.serviceWorker?.controller,
      null,
      { timeout: 15000 },
    );
    const cached = await page.evaluate(async () => {
      const c = await caches.open("filing-desk-static-v2");
      return (await c.keys()).map((r) => new URL(r.url).pathname).sort();
    });
    assert.deepEqual(cached, [
      "/desk-192.png",
      "/desk-512.png",
      "/desk-mask.png",
      "/offline.html",
    ]);
    const manifest = await (await request("/manifest.webmanifest")).json();
    assert.equal(manifest.display, "standalone");
    await context.setOffline(true);
    await page.goto(origin + "/research?offline=1", {
      waitUntil: "domcontentloaded",
    });
    await page.getByText("You’re offline").waitFor();
    assert.doesNotMatch(await page.locator("body").innerText(), launchLabels);
    assert.equal(
      await page.evaluate(() =>
        fetch("/api/health")
          .then(() => true)
          .catch(() => false),
      ),
      false,
    );
    await context.setOffline(false);
    console.log(
      "PASS",
      width,
      "research, recommendations blocked, manifest, static cache and offline fallback",
    );
    await Promise.all(scripts);
    assert.ok(scripts.length > 0);
    assert.deepEqual(errors, []);
    console.log(
      "PASS clean Chromium context",
      width,
      "search, calculators, recovery UI and",
      scripts.length,
      "client scripts",
    );
    await context.close();
  }
} finally {
  await browser?.close();
  server?.kill("SIGTERM");
}
