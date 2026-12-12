// Read-only HTTPS release gate. Never follow redirects with staging credentials.
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

const { SITE_URL, STAGING_PASSWORD, EXPECT_STAGE, GITHUB_SHA } = process.env;
assert.ok(/^https:\/\/[\w.-]+$/.test(SITE_URL), "Expected bare HTTPS origin");
assert.ok(["staging", "beta", "production"].includes(EXPECT_STAGE));
assert.ok(/^[a-f0-9]{40}$/.test(GITHUB_SHA), "Expected full reviewed revision");
const staging = EXPECT_STAGE === "staging";
const beta = EXPECT_STAGE === "beta";
const privateIndex = staging || beta;
if (staging) assert.ok(STAGING_PASSWORD?.length >= 24, "Missing staging login");

function request(path, { auth = true, method = "GET" } = {}) {
  const url = new URL(path, SITE_URL);
  assert.equal(url.origin, SITE_URL);
  return fetch(url, {
    method,
    redirect: "manual",
    headers: staging && auth
      ? { Authorization: "Basic " + Buffer.from("review:" + STAGING_PASSWORD).toString("base64") }
      : {},
    signal: AbortSignal.timeout(12000),
  });
}

let healthy = false;
for (let i = 0; i < 36 && !healthy; i++) {
  try {
    const res = await request("/api/health", { auth: false });
    const info = await res.json();
    healthy = res.ok && info.stage === EXPECT_STAGE &&
      info.status === "ok" && info.revision === GITHUB_SHA.slice(0, 12);
  } catch {
    // The previous deployment may be terminating while the new one starts up.
  }
  if (!healthy && i < 35) await delay(5000);
}
assert.ok(healthy, "Revision missing, unhealthy or wrong stage");

if (staging) {
  for (const path of ["/", "/api/v1/desk", "/profile"]) {
    const res = await request(path, { auth: false });
    assert.equal(res.status, 401, path);
    assert.match(res.headers.get("www-authenticate") ?? "", /^Basic /i);
  }
}
assert.equal((await request("/download")).status, 404, "Source ZIP exposed");
const job = await request("/api/jobs/collect", { auth: false, method: "POST" });
assert.ok((beta ? [401] : [401, 503]).includes(job.status), "Unexpected public scheduler response");
const admin = await request("/admin");
assert.ok([303, 307].includes(admin.status), "Admin route accessible without sign-in");
assert.match(admin.headers.get("x-robots-tag") ?? "", /noindex/);
const api = await request("/api/v1/desk");
assert.equal(api.status, 200);
assert.match(api.headers.get("cache-control") ?? "", /no-store/);
const data = await api.json();
assert.equal(data.state, "available", "Hosted data unavailable");
assert.ok(data.news.every(x => x.status === "published"), "Unpublished article exposed");
assert.ok(data.ipos.every(x => x.verified_at), "Unverified IPO exposed");

const home = await request("/");
assert.equal(home.status, 200);
assert.match(home.headers.get("strict-transport-security") ?? "", /max-age=[1-9]/i);
const nonce = home.headers.get("content-security-policy")?.match(/'nonce-([^']+)'/)?.[1];
assert.ok(nonce && (await home.text()).includes('nonce="' + nonce + '"'), "Missing matching nonce");
assert.equal((home.headers.get("x-robots-tag") ?? "").includes("noindex"), privateIndex);
if (beta) {
  assert.ok(!home.headers.has("www-authenticate"));
  const profile = await request("/profile");
  assert.equal(profile.status, 200);
  const html = await profile.text();
  assert.ok(html.includes("Registration is closed") && !html.includes("Create account"));
  assert.ok(html.includes('aria-label="Filing Desk India home"') && !html.includes('class="beta-label"'));
  assert.ok(/<meta name="robots" content="noindex, nofollow"/.test(html));
  assert.equal((await request("/account")).status, 307);
  assert.equal((await request("/api/payments/webhook", { method: "POST" })).status, 404);
}
const robots = await request("/robots.txt", { auth: false });
const sitemap = await request("/sitemap.xml");
assert.equal(robots.status, 200);
assert.equal(sitemap.status, 200);
const rules = await robots.text(), xml = await sitemap.text();
assert.equal(/^Disallow: \/\s*$/m.test(rules), privateIndex, "Incorrect robots policy");
if (privateIndex) {
  assert.ok(!xml.includes("<loc>"), "Non-production sitemap leaked entries");
} else {
  assert.ok(rules.includes("Sitemap: " + SITE_URL + "/sitemap.xml"));
  assert.ok(xml.includes("<loc>" + SITE_URL + "/</loc>"));
  for (const [, link] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u = new URL(link);
    assert.equal(u.origin, SITE_URL);
    assert.doesNotMatch(u.pathname, /^\/(admin|account|auth|profile|watchlist|api|download)(\/|$)/);
  }
  for (const [section, record] of [["news", data.news[0]], ["ipos", data.ipos[0]]]) {
    assert.ok(record && /^[a-z0-9-]+$/.test(record.slug), "No reviewed " + section);
    const path = "/" + section + "/" + record.slug;
    assert.ok(xml.includes("<loc>" + SITE_URL + path + "</loc>"));
    const detail = await request(path);
    assert.equal(detail.status, 200);
    assert.ok(!detail.headers.get("x-robots-tag")?.includes("noindex"));
    const html = await detail.text();
    assert.ok(html.includes('rel="canonical" href="' + SITE_URL + path + '"'), "Missing canonical");
    if (section === "news") assert.ok(html.includes('"@type":"NewsArticle"'), "Missing NewsArticle");
  }
}
console.log("PASS", EXPECT_STAGE, GITHUB_SHA.slice(0, 12), "HTTPS, access controls, Data API, CSP and indexing");
