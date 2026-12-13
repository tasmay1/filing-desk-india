// Exercise a completed build without provider configuration, even with demo requested.
import { randomBytes } from "node:crypto";import {readdirSync,readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
const marker=randomBytes(32).toString("hex");
const base = "http://127.0.0.1:3200";
const server = spawn(
  process.execPath,
  [
    resolve("node_modules/next/dist/bin/next"),
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3200",
  ],
  {
    cwd: "apps/web",
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      FILING_DESK_DEMO: "true",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: marker,GEMINI_API_KEY:marker,RAZORPAY_KEY_SECRET:marker,DEPLOYMENT_STAGE:"local",
      CRON_SECRET: "",
      SOURCE_ARCHIVE_PATH: "",
    },
  },
);
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw new Error("Production server exited");
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    await sleep(200);
  }
  for (const path of [
    "/",
    "/news",
    "/ipos",
    "/markets",
    "/filings",
    "/calendar",
    "/calculators",
    "/watchlist",
    "/profile",
    "/admin",
    "/premium",
    "/policies/privacy",
  ]) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200, path);
    const body = await res.text();
    assert.doesNotMatch(
      body,
      /Aranya Renewables|Meridian Circuits|24,718.40|Demo story|Demo data|Download project files|India CPI inflation release|Local integration test/i,
      path,
    );
    if (path === "/markets") assert.match(body, /Market data unavailable/);
  }
  for (const path of [
    "/news/rbi-policy-watch",
    "/ipos/aranya-renewables",
    "/filings/filing-0",
    "/download",
  ]) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  const home=await fetch(base)
  const csp=home.headers.get("content-security-policy")
  assert.match(csp,/script-src 'self' 'nonce-/)
  const html=await home.text()
  assert.ok(html.includes('nonce="'+csp.match(/nonce-([^']+)/)[1]+'"'))
  assert.ok(!html.includes(marker))
  for(const f of readdirSync("apps/web/.next/static",{recursive:true}).filter(x=>x.endsWith(".js"))){
   const js=readFileSync("apps/web/.next/static/"+f,"utf8")
   assert.doesNotMatch(js, /Oravel Stays \(OYO\)|oravel-stays-limited-rhp_106105/, "Editorial snapshot in browser asset "+f)
   assert.ok(!js.includes(marker)&&!/SUPABASE_SERVICE_ROLE_KEY|GEMINI_API_KEY|RAZORPAY_KEY_SECRET/.test(js),f)
  }
  for(const path of ["/profile","/account","/admin","/watchlist","/my-desk","/portfolio","/updates","/auth/callback"]){
    const res=await fetch(base+path,{redirect:"manual"})
    assert.match(res.headers.get("cache-control")??"",/no-store/,path)
    assert.match(res.headers.get("x-robots-tag")??"",/noindex/,path)
  }
  assert.match(await (await fetch(base+"/robots.txt")).text(),/Disallow: \//)
  assert.doesNotMatch(await (await fetch(base+"/sitemap.xml")).text(),/<loc>/)
  assert.equal((await fetch(base+"/api/health")).status,200)
  assert.equal((await fetch(base+"/api/payments/webhook",{method:"POST"})).status,404)
  console.log("PASS CSP nonce, staging indexing defaults, private routes, test billing and browser secret checks")
  const api = await fetch(base + "/api/v1/desk");
  assert.equal(api.headers.get("cache-control"), "no-store");
  const data = await api.json();
  assert.equal(data.state, "unconfigured");
  for (const field of ["news", "ipos", "events", "filings", "quotes"])
    assert.deepEqual(data[field], []);
  assert.equal(
    (await fetch(base + "/api/jobs/collect", { method: "POST" })).status,
    503,
  );
  console.log(
    "PASS production isolation across 12 pages, 4 restricted routes, public API and scheduler",
  );
} finally {
  server.kill("SIGTERM");
}
