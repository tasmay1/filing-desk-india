// Disposable, local-only stack. No email or hosted credentials are used.
import { chromium, expect } from "@playwright/test";
import { randomBytes, createHmac } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { createServer, request } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const prefix = "desk-check-" + randomBytes(5).toString("hex");
const secret = randomBytes(40).toString("hex"),
  password = randomBytes(18).toString("hex");
const docker = (args, input) =>
  execFileSync("docker", ["--host=unix:///var/run/docker.sock", ...args], {
    input,
    encoding: "utf8",
    timeout: 120000,
  }).trim();
const sql = (input) =>
  docker(
    [
      "exec",
      "-i",
      prefix + "-db",
      "psql",
      "-X",
      "-At",
      "-U",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
    ],
    input,
  );
const run = (name, image, env, port) =>
  docker([
    "run",
    "--name",
    prefix + "-" + name,
    "--network",
    prefix,
    "--network-alias",
    name,
    "-d",
    ...(port ? ["-p", "127.0.0.1::" + port] : []),
    ...Object.entries(env).flatMap(([k, v]) => ["-e", k + "=" + v]),
    image,
  ]);
const portFor = (name, port) =>
  Number(
    docker(["port", prefix + "-" + name, String(port)])
      .split(":")
      .pop(),
  );
const encode = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const signing =
  encode({ alg: "HS256", typ: "JWT" }) +
  "." +
  encode({ role: "anon", exp: Math.floor(Date.now() / 1000) + 1800 });
const anon =
  signing +
  "." +
  createHmac("sha256", secret).update(signing).digest("base64url");
let gateway, next, browser;
const base = "http://127.0.0.1:3117";
async function ready(check, name) {
  for (let i = 0; i < 80; i++) {
    try {
      if (await check()) return;
    } catch {}
    await sleep(500);
  }
  throw new Error(name + " failed to start");
}
try {
  docker(["network", "create", prefix]);
  run("db", "postgres:17-alpine", { POSTGRES_PASSWORD: password });
  await ready(
    () =>
      docker([
        "exec",
        prefix + "-db",
        "pg_isready",
        "-h",
        "127.0.0.1",
        "-U",
        "postgres",
      ]).includes("accepting"),
    "Postgres",
  );
  sql(
    "create schema auth; alter role postgres set search_path to auth,public; create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;",
  );
  const dbUri =
    "postgres://postgres:" + password + "@db:5432/postgres?sslmode=disable";
  run(
    "auth",
    "supabase/gotrue:v2.177.0",
    {
      GOTRUE_API_HOST: "0.0.0.0",
      GOTRUE_API_PORT: "9999",
      API_EXTERNAL_URL: base,
      GOTRUE_SITE_URL: base,
      GOTRUE_DB_DRIVER: "postgres",
      GOTRUE_DB_DATABASE_URL: dbUri,
      GOTRUE_DB_NAMESPACE: "auth",
      GOTRUE_JWT_SECRET: secret,
      GOTRUE_JWT_AUD: "authenticated",
      GOTRUE_JWT_DEFAULT_GROUP_NAME: "authenticated",
      GOTRUE_EXTERNAL_EMAIL_ENABLED: "true",
      GOTRUE_MAILER_AUTOCONFIRM: "true",
      GOTRUE_MFA_TOTP_ENROLL_ENABLED: "true",
      GOTRUE_MFA_TOTP_VERIFY_ENABLED: "true",
    },
    9999,
  );
  const authPort = portFor("auth", 9999);
  await ready(
    async () => (await fetch("http://127.0.0.1:" + authPort + "/health")).ok,
    "GoTrue",
  );
  sql(`create or replace function auth.uid() returns uuid language sql stable as $$select (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid$$;
 grant usage on schema auth to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`);
  for (const file of readdirSync("supabase/migrations")
    .filter((n) => n.endsWith(".sql"))
    .sort())
    sql(readFileSync("supabase/migrations/" + file));
  // Verify direct GoTrue signup is blocked before the disposable stack
  // exercises the separate, registration-enabled lifecycle.
  const blocked = await fetch("http://127.0.0.1:" + authPort + "/signup", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "closed@example.invalid",
      password,
      data: { role: "admin", invited_at: new Date().toISOString() },
    }),
  });
  assert.ok(!blocked.ok);
  assert.equal(sql("select count(*) from auth.users"), "0");
  assert.equal(sql("select public.registration_guard_active()"), "t");
  console.log("PASS local direct signup denied");
  sql(
    "alter table auth.users disable trigger filing_invitation_only, disable trigger filing_invitation_commit",
  );
  sql(`insert into public.sources(key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled)
 values('local','Local fixture','https://example.invalid','official','approved','isolated test',true,true);`);
  run(
    "api",
    "postgrest/postgrest:v12.2.12",
    {
      PGRST_DB_URI: dbUri,
      PGRST_DB_ANON_ROLE: "anon",
      PGRST_JWT_SECRET: secret,
      PGRST_DB_SCHEMAS: "public",
    },
    3000,
  );
  const apiPort = portFor("api", 3000);
  await ready(
    async () => (await fetch("http://127.0.0.1:" + apiPort + "/articles")).ok,
    "PostgREST",
  );
  gateway = createServer((req, res) => {
    const auth = req.url.startsWith("/auth/v1/");
    const dest = request(
      {
        host: "127.0.0.1",
        port: auth ? authPort : apiPort,
        method: req.method,
        headers: req.headers,
        path: req.url.replace(/^\/(auth|rest)\/v1/, ""),
      },
      (source) => {
        res.writeHead(source.statusCode, source.headers);
        source.pipe(res);
      },
    );
    dest.on("error", () => {
      res.writeHead(502);
      res.end();
    });
    req.pipe(dest);
  });
  await new Promise((done) => gateway.listen(0, "127.0.0.1", done));
  const endpoint = "http://127.0.0.1:" + gateway.address().port;
  next = spawn(
    process.execPath,
    [
      resolve("node_modules/next/dist/bin/next"),
      "dev",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3117",
    ],
    {
      cwd: "apps/web",
      stdio: "inherit",
      env: {
        ...process.env,
        DESK_DIST_DIR: ".next-integration",
        NEXT_TELEMETRY_DISABLED: "1",
        FILING_DESK_DEMO: "false",
        NEXT_PUBLIC_SITE_URL: base,
        NEXT_PUBLIC_SUPABASE_URL: endpoint,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: anon,
        SUPABASE_SERVICE_ROLE_KEY: "",
        AUTH_GOOGLE_ENABLED: "false",
        SOURCE_ARCHIVE_PATH: "",
      },
    },
  );
  await ready(async () => (await fetch(base + "/profile")).ok, "Next");
  assert.equal(
    (await (await fetch(base + "/api/v1/desk")).json()).state,
    "available",
  );
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  });
  const page = await browser.newPage({ baseURL: base });
  page.setDefaultTimeout(18000);
  const visit = async (path) => {
    await page.goto(path);
    await page.waitForSelector("html[data-ready]");
  };
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).last();
  const visible = (locator) => expect(locator).toBeVisible({ timeout: 15000 });
  await visit("/profile");
  await button("Create account").click();
  const credentials = async () => {
    await page.getByLabel("Email address").fill("reader@example.com");
    await page.getByLabel("Password", { exact: true }).fill(password);
  };
  await credentials();
  await button("Create account").click();
  await visible(page.getByText("Account details", { exact: true }));
  console.log("PASS local registration and session");
  await page.goto("/admin");
  await visible(page.getByRole("heading", { name: /page isn.t available/i }));
  await visit("/watchlist");
  await page.getByLabel("Company symbol").fill("SAMPLE");
  await button("Add company").click();
  await visible(page.getByRole("link", { name: "SAMPLE · NSE" }));
  await visit("/account");
  await page.getByLabel("Display name").fill("Local reader");
  await page.getByLabel("Economy").check();
  await button("Save preferences").click();
  await visible(page.getByText("Your changes have been saved."));
  await visit("/profile");
  await button("Sign out").click();
  await visible(page.getByLabel("Email address"));
  assert.equal(sql("select count(*) from public.watchlist_items;"), "1");
  sql(
    "insert into public.user_roles(user_id,role) select id,'admin' from auth.users;",
  );
  await credentials();
  await button("Sign in").click();
  await visible(button("Set up authenticator"));
  assert.equal(
    await page.getByRole("link", { name: "Admin workspace" }).count(),
    0,
  );
  await button("Set up authenticator").click();
  const seed = await page.getByTestId("setup-key").textContent();
  const bits = [...seed.toUpperCase().replace(/=+$/, "")]
    .map((c) =>
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
        .indexOf(c)
        .toString(2)
        .padStart(5, "0"),
    )
    .join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  if (Date.now() % 30000 > 27000) await sleep(3200);
  const count = Buffer.alloc(8);
  count.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const hash = createHmac("sha1", key).update(count).digest();
  const otp = ((hash.readUInt32BE(hash[19] & 15) & 0x7fffffff) % 1000000)
    .toString()
    .padStart(6, "0");
  await page.getByLabel("Authenticator code").fill(otp);
  await button("Verify code").click();
  await visible(page.getByRole("link", { name: "Admin workspace" }));
  console.log("PASS authenticator enrollment, TOTP and AAL2 admin access");
  console.log(
    "PASS reader isolation, watchlist, preferences, sign out, sign in and role checks",
  );
  await visit("/admin");
  await visible(page.getByRole("heading", { name: "Editorial review queue" }));
  await visit("/admin/content/news?id=new");
  for (const [name, value] of Object.entries({
    headline: "Local integration test",
    slug: "local-test",
    summary: "Local editorial fixture",
    category: "economy",
    source_url: "https://example.invalid",
    dedupe_key: "local-test",
  }))
    await page.locator('[name="' + name + '"]').fill(value);
  await page
    .locator('select[name="source_id"]')
    .selectOption({ label: "Local fixture · approved" });
  await page.locator('select[name="status"]').selectOption("published");
  await button("Save record").click();
  await visible(page.getByText(/Record saved/));
  const result = await (await fetch(base + "/api/v1/desk")).json();
  assert.equal(result.news[0].slug, "local-test");
  sql(
    "insert into public.market_quotes(symbol,display_name,value,change_percent,frequency,observed_at,source_id,verified_at) select 'CHECK','Local observation',100.45,-0.35,'delayed',now(),id,now() from public.sources where key='local';",
  );
  const snapshot = await (await fetch(base + "/api/v1/desk")).json();
  assert.equal(typeof snapshot.quotes[0].value, "string");
  await visit("/markets");
  await visible(page.getByRole("heading", { name: "Local observation" }));
  await visit("/news?feed=interests");
  await visible(page.getByText("Economy", { exact: true }).first());
  await visible(
    page.getByRole("link", { name: "Local integration test", exact: true }),
  );
  await visit("/news/local-test");
  await button("Save to account").click();
  await visible(page.getByText("Your changes have been saved."));
  await visit("/watchlist");
  await visible(page.getByRole("link", { name: "Local integration test" }));
  sql("update public.sources set is_enabled=false;");
  assert.equal(
    (await (await fetch(base + "/api/v1/desk")).json()).news.length,
    0,
  );
  console.log(
    "PASS editor publication, public API, save and immediate revocation",
  );
  await visit("/account");
  await page.getByLabel("Confirmation").fill("DELETE");
  await button("Permanently delete my account").click();
  await visible(page.getByLabel("Email address"));
  assert.equal(
    sql(
      "select (select count(*) from auth.users)+(select count(*) from public.saved_articles)+(select count(*) from public.watchlist_items);",
    ),
    "0",
  );
  console.log("PASS self-deletion and cascading personal record removal");
} finally {
  await browser?.close();
  next?.kill("SIGTERM");
  gateway?.close();
  for (const name of ["api", "auth", "db"])
    try {
      docker(["rm", "--volumes", "--force", prefix + "-" + name]);
    } catch {}
  try {
    docker(["network", "rm", prefix]);
  } catch {}
}
