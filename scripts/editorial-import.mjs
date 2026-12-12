// Offline review tool. Emit one transaction for a trusted operator, never publish or change rights.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const hosts = {
  fed: "www.federalreserve.gov",
  bls_schedule: "www.bls.gov",
  pib: "www.pib.gov.in",
  mospi: "www.mospi.gov.in",
  issues: "www.sebi.gov.in",
  sebi: "www.sebi.gov.in",
  rbi: "www.rbi.org.in",
  finance: "finmin.gov.in",
  infosys: "www.infosys.com",
};
function check(value, max = 200) {
  assert.ok(
    typeof value === "string" &&
      value.trim() &&
      value.length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value),
    "Invalid text",
  );
  return value.trim();
}
function iso(v) {
  assert.match(v, /^\d{4}-\d\d-\d\d$/);
  assert.equal(new Date(v + "T00:00:00Z").toISOString().slice(0, 10), v);
  return v;
}
function url(source, value) {
  const u = new URL(check(value, 2000));
  assert.ok(
    Object.hasOwn(hosts, source) &&
      u.hostname === hosts[source] &&
      u.protocol === "https:" &&
      !u.port &&
      !u.username &&
      !u.password &&
      !u.hash,
    "Invalid source link",
  );
  return u.href;
}
function slug(v) {
  assert.match(check(v, 180), /^[a-z0-9]+(-[a-z0-9]+)*$/);
  return v;
}
const string = (v) => "'" + v.replaceAll("'", "''") + "'";
const hash = (v) => createHash("sha256").update(v).digest("hex");
export function transaction(batch) {
  assert.ok(Array.isArray(batch) && batch.length > 0 && batch.length <= 500);
  const rows = new Map();
  for (const row of batch) {
    const { source, type } = row;
    const link = url(source, row.url);
    const id = string(link),
      s = string(source),
      title = string(check(row.title));
    const sub = " from public.sources s where s.key=" + s;
    let key, sql;
    if (type === "news") {
      const day = string(iso(row.date)),
        summary = string(check(row.summary, 2000)),
        impact = string(check(row.impact, 3000));
      const detail = string(check(row.detail ?? row.summary, 3000));
      const category = string(slug(row.category));
      const company = row.company
        ? "array[" + string(check(row.company)) + "]"
        : "array[]::text[]";
      const prid = new URL(link).searchParams.get("PRID");
      if (source === "pib")
        assert.match(prid ?? "", /^\d+$/, "Direct release required");
      const identity = prid && source === "pib" ? "pib:" + prid : link;
      const match =
        source === "pib"
          ? "(source_url=" +
            id +
            " or substring(source_url from '[?&]PRID=([0-9]+)')=" +
            string(prid) +
            ")"
          : "source_url=" + id;
      key = type + identity;
      sql = `update public.articles set headline=${title},summary=${summary},what_happened=${detail},why_it_matters=${impact},companies=${company},source_day=${day},category=${category},ai_generated=true
 where source_id=(select id from public.sources where key=${s}) and source_url=${id} and status='draft' and headline=summary and what_happened is null and why_it_matters is null and published_at is null and verified_at is null;
insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,what_happened,why_it_matters,companies,source_day,category,status,ai_generated)
select s.id,${id},'desk-${hash(identity).slice(0, 24)}','${hash(identity)}',${title},${summary},${detail},${impact},${company},${day},${category},'draft',true${sub}
 and not exists(select from public.articles where source_id=s.id and ${match}) on conflict do nothing;`;
    } else if (type === "event") {
      const day = iso(row.date),
        region = row.region,
        ref = string(check(row.key, 180));
      assert.match(row.key, /^[a-z0-9]+([_-][a-z0-9]+)*$/);
      assert.ok(["india", "international"].includes(region));
      const timed = row.time != null;
      if (timed) assert.match(row.time, /^([01]\d|2[0-3]):[0-5]\d$/);
      key = type + source + ref;
      sql = `insert into public.calendar_events(source_id,source_url,title,source_event_key,category,region,importance,starts_at,ends_at,all_day)
select s.id,${id},${title},${ref},'economy','${region}','${row.importance === "high" ? "high" : "medium"}','${day} ${row.time ?? "00:00"}+05:30',${timed ? "null" : "'" + day + " 23:59:59+05:30'"},${!timed}${sub}
 and not exists(select from public.calendar_events where region='${region}' and lower(title)=lower(${title}) and (starts_at at time zone 'Asia/Kolkata')::date='${day}') on conflict do nothing;`;
    } else if (type === "ipo") {
      assert.equal(source, "issues");
      const open = iso(row.open),
        close = iso(row.close),
        asOf = iso(row.asOf);
      assert.ok(open <= close && ["sme", "mainboard"].includes(row.segment));
      const rhp = string(url(source, row.rhp));
      assert.ok(row.rhp.toLowerCase().endsWith(".pdf"));
      const refs = row.references.map((r) => {
        assert.ok(
          Number.isSafeInteger(r.page) && r.page > 0 && r.page <= 10000,
        );
        return {
          document: "RHP",
          page: r.page,
          topic: check(r.topic, 120),
          excerpt: check(r.excerpt, 1400),
        };
      });
      assert.ok(refs.length > 0 && refs.length <= 80);
      key = type + rhp;
      const status =
        asOf < open ? "upcoming" : asOf > close ? "closed" : "open";
      sql = `insert into public.ipos(source_id,source_url,company_name,slug,segment,status,open_date,close_date,rhp_url,document_references,registrar,exchange,description)
 select s.id,${id},${title},${string(slug(row.slug))},'${row.segment}','${status}','${open}','${close}',${rhp},${string(JSON.stringify(refs))}::jsonb,${string(check(row.registrar))},${string(check(row.exchange))},${string(check(row.description, 2000))}${sub}
 and not exists(select from public.ipos where rhp_url=${rhp} or source_url=${id} or (lower(company_name)=lower(${title}) and open_date='${open}')) on conflict do nothing;`;
    } else throw Error("Unknown record type");
    if (rows.has(key))
      assert.equal(
        rows.get(key),
        sql,
        "Conflicting evidence, reconcile before importing",
      );
    rows.set(key, sql);
  }
  return [
    "begin;",
    "set local standard_conforming_strings=on;",
    "set local role service_role;",
    "select pg_advisory_xact_lock(572382);",
    ...rows.values(),
    "commit;",
    "",
  ].join("\n");
}
if (import.meta.main)
  process.stdout.write(
    transaction(JSON.parse(readFileSync(process.argv[2], "utf8"))),
  );
