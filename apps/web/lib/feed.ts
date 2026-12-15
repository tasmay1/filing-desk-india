import { nonCommercialStage } from "./widgets.ts";
import { blsCalendar, blsFeed } from "./bls.ts";
import { indiaMetadata, indiaProvider, indiaFeeds } from "./india.ts";
import { createHash } from "node:crypto";
import { lookup } from "node:dns/promises";
import { get } from "node:https";
import { BlockList, isIP } from "node:net";
import { SaxesParser } from "saxes";
export type Format = "rss" | "atom" | "json" | "ics";
const blocked = new BlockList();
for (const [net, len] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const)
  blocked.addSubnet(net, len);
function endpointUrl(endpoint: string, allowed: string[]) {
  const url = new URL(endpoint);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.hash ||
    isIP(url.hostname) ||
    url.hostname.includes(":") ||
    !allowed.includes(url.hostname)
  )
    throw Error("HOST_NOT_APPROVED");
  return url;
}
export function pin(endpoint: string, allowed: string[], ips: string[]) {
  const url = endpointUrl(endpoint, allowed);
  if (!ips.length || ips.some((ip) => isIP(ip) !== 4 || blocked.check(ip)))
    throw Error("HOST_NOT_PUBLIC");
  return { url, address: ips[0] };
}
function plain(value: string) {
  return value
    .replace(/<[^>]{0,2000}>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function parseFeed(
  body: string,
  format: Format,
): Record<string, unknown>[] {
  if (Buffer.byteLength(body) > 2_000_000) throw Error("FEED_TOO_LARGE");
  if (format === "json") {
    const data = JSON.parse(body);
    if (
      !Array.isArray(data?.items) ||
      data.items.length > 100 ||
      data.items.some(
        (v: unknown) => !v || typeof v !== "object" || Array.isArray(v),
      )
    )
      throw Error("INVALID_FEED");
    return data.items;
  }
  if (
    !["rss", "atom"].includes(format) ||
    /<!\s*(?:doctype|entity)\b/i.test(body)
  )
    throw Error("UNSAFE_XML");
  const records: Record<string, unknown>[] = [],
    stack: string[] = [];
  const atom = format === "atom",
    entry = atom ? "entry" : "item";
  const parser = new SaxesParser({ xmlns: true });
  let current: Record<string, string> | null = null,
    element = "",
    depth = 0,
    seen = 0;
  parser.on("doctype", () => {
    throw Error("UNSAFE_XML");
  });
  parser.on("opentag", (tag) => {
    const name = tag.local;
    stack.push(name);
    if (
      stack.length > 24 ||
      ++seen > 16000 ||
      (stack.length === 1 && name !== (atom ? "feed" : "rss"))
    )
      throw Error("INVALID_FEED");
    if (name === entry && !current) {
      current = Object.create(null);
      depth = stack.length;
    } else if (current && stack.length === depth + 1) {
      element = [
        "title",
        "description",
        "summary",
        "link",
        "pubDate",
        "published",
        "updated",
        "content",
      ].includes(name)
        ? name
        : "";
      if (atom && element === "link") {
        const rel = tag.attributes.rel?.value;
        if (!rel || rel === "alternate")
          current.link = tag.attributes.href?.value || "";
        element = "";
      }
    }
  });
  function append(text: string) {
    if (current && element) current[element] = (current[element] ?? "") + text;
  }
  parser.on("text", append);
  parser.on("cdata", append);
  parser.on("closetag", () => {
    if (current && stack.length === depth) {
      const headline = plain(current.title || "").slice(0, 200),
        link = new URL((current.link || "").trim());
      const stamp = current.published || current.pubDate || current.updated;
      if (
        !headline ||
        link.protocol !== "https:" ||
        link.username ||
        link.password ||
        !stamp ||
        !/(?:Z|[+-]\d\d:?\d\d|GMT|UTC)\s*$/i.test(stamp) ||
        !Number.isFinite(Date.parse(stamp)) ||
        records.length >= 100
      )
        throw Error("INVALID_FEED_ITEM");
      const hash = createHash("sha256").update(link.href).digest("hex");
      records.push({
        headline,
        slug: "release-" + hash.slice(0, 24),
        summary:
          plain(
            current.description ||
              current.summary ||
              current.content ||
              headline,
          ).slice(0, 2000) || headline,
        category: "economy",
        source_url: link.href,
        dedupe_key: hash,
        source_published_at: new Date(stamp).toISOString(),
      });
      current = null;
    }
    if (stack.length === depth + 1) element = "";
    stack.pop();
  });
  parser.write(body).close();
  if (!seen) throw Error("INVALID_FEED");
  return records;
}
export function dailyFeed(endpoint: string) {
  return endpoint === blsFeed || endpoint === indiaFeeds.ogd;
}

export function feedError(
  status: number | undefined,
  encoding?: string,
  size?: string,
) {
  if (status !== 200) return "FEED_HTTP_" + (status ?? "UNKNOWN");
  if (encoding && encoding !== "identity") return "UNSUPPORTED_ENCODING";
  if (Number(size) > 2_000_000) return "FEED_TOO_LARGE";
}

// Short, bounded retry cache. Check the current host policy on every call.
const snapshots = new Map<
  string,
  {
    until: number;
    etag?: string;
    modified?: string;
    records: Record<string, unknown>[];
  }
>();
export async function readFeed(endpoint: string, format: Format) {
  const allowed = (process.env.FEED_ALLOWED_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);
  const india = indiaProvider(endpoint);
  if (india) {
    if (
      process.env.INDIA_RSS_ENABLED !== "true" ||
      !nonCommercialStage(process.env.DEPLOYMENT_STAGE) ||
      format !== "rss"
    )
      throw Error("INDIA_FEED_DISABLED");
    allowed.push(new URL(endpoint).hostname);
  }
  const calendar = endpoint === blsFeed;
  if (calendar || format === "ics") {
    if (
      !calendar ||
      format !== "ics" ||
      !nonCommercialStage(process.env.DEPLOYMENT_STAGE) ||
      process.env.BLS_CALENDAR_ENABLED !== "true"
    )
      throw Error("CALENDAR_DISABLED");
    allowed.push("www.bls.gov");
  }
  const url = endpointUrl(endpoint, allowed);
  const cacheable =
    calendar ||
    !!india ||
    (format === "rss" &&
      endpoint === "https://www.federalreserve.gov/feeds/press_monetary.xml");
  const recent = cacheable ? snapshots.get(endpoint) : undefined;
  if (recent && recent.until > Date.now())
    return structuredClone(recent.records);
  let etag: string | undefined, modified: string | undefined;
  const signal = AbortSignal.timeout(12000);
  const ips = await Promise.race([
    lookup(url.hostname, { family: 4, all: true }),
    new Promise<never>((_, reject) =>
      signal.addEventListener("abort", () => reject(Error("DNS_TIMEOUT")), {
        once: true,
      }),
    ),
  ]);
  const { address } = pin(
    endpoint,
    allowed,
    ips.map((r) => r.address),
  );
  // Dial only the verified address. The original host remains the TLS and HTTP identity.
  const body = await new Promise<string | null>((resolve, reject) => {
    const req = get(
      url,
      {
        agent: false,
        family: 4,
        lookup: (_host, _opts, cb) => cb(null, address, 4),
        servername: url.hostname,
        signal,
        headers: {
          ...(dailyFeed(endpoint)
            ? {
                "User-Agent":
                  "FilingDeskIndia/1.0 (+https://web-staging-0695b24d.up.railway.app/policies/contact)",
              }
            : {}),
          ...(recent?.etag ? { "If-None-Match": recent.etag } : {}),
          ...(recent?.modified ? { "If-Modified-Since": recent.modified } : {}),
          Accept: calendar
            ? "text/calendar"
            : "application/rss+xml, application/atom+xml, application/json, application/xml, text/xml",
          "Accept-Encoding": "identity",
        },
      },
      (res) => {
        res.on("error", reject);
        if (
          recent &&
          res.statusCode === 304 &&
          (recent.etag || recent.modified)
        ) {
          res.resume();
          resolve(null);
          return;
        }
        etag = res.headers.etag;
        modified = res.headers["last-modified"];
        const errorCode = feedError(
          res.statusCode,
          res.headers["content-encoding"],
          res.headers["content-length"],
        );
        if (errorCode) {
          res.destroy();
          reject(Error(errorCode));
          return;
        }
        const chunks: Buffer[] = [];
        let bytes = 0;
        res.on("data", (b: Buffer) => {
          bytes += b.length;
          if (bytes > 2_000_000) {
            res.destroy();
            reject(Error("FEED_TOO_LARGE"));
          } else chunks.push(b);
        });
        res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      },
    );
    req.on("error", reject);
  });
  if (body === null && recent) {
    const items = calendar
      ? recent.records.filter(
          (x) => Date.parse(String(x.starts_at)) > Date.now(),
        )
      : recent.records;
    if (!items.length) throw Error("NO_FUTURE_RELEASES");
    return structuredClone(items);
  }
  if (body === null) throw Error("INVALID_FEED");
  const records = calendar
    ? blsCalendar(body)
    : india
      ? indiaMetadata(body, india)
      : parseFeed(body, format);
  if (cacheable)
    snapshots.set(endpoint, {
      etag,
      modified,
      records: structuredClone(records),
      until: Date.now() + 60000,
    });
  return records;
}
