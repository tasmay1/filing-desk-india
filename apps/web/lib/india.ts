import { SaxesParser } from "saxes";

export const indiaFeeds = {
  rbi: "https://www.rbi.org.in/pressreleases_rss.xml",
  ogd: "https://www.data.gov.in/backend/dms/v1/rss.xml",
} as const;

type Provider = keyof typeof indiaFeeds;
export function indiaProvider(endpoint: string): Provider | undefined {
  if (endpoint === indiaFeeds.rbi) return "rbi";
  if (endpoint === indiaFeeds.ogd) return "ogd";
}

const catalogs = new Set([
  "current-daily-price-various-commodities-various-markets-mandi",
  "udyam-registration-msme-registration",
]);

// These feeds omit UTC offsets. Keep the printed day and the uninterpreted stamp.
function sourceDay(provider: Provider, stamp: string) {
  const parsed =
    provider === "rbi"
      ? /^(\w{3}), (\d{1,2}) (\w{3}) (\d{4}) (?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.exec(
          stamp,
        )
      : /^(\w{3}), (\d{2})\/(\d{2})\/(\d{4}) - (?:[01]\d|2[0-3]):[0-5]\d$/.exec(
          stamp,
        );
  if (!parsed) throw Error("INVALID_SOURCE_DATE");
  const [, weekday, a, b, year] = parsed;
  const month =
    provider === "rbi"
      ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
          .split(" ")
          .indexOf(b) + 1
      : Number(a);
  const day = Number(provider === "rbi" ? a : b);
  const when = new Date(Date.UTC(Number(year), month - 1, day));
  if (
    when.getUTCFullYear() !== Number(year) ||
    when.getUTCMonth() !== month - 1 ||
    when.getUTCDate() !== day ||
    when.toUTCString().slice(0, 3) !== weekday
  )
    throw Error("INVALID_SOURCE_DATE");
  return when.toISOString().slice(0, 10);
}

function sourceUrl(provider: Provider, value: string) {
  if (provider === "rbi") {
    // Official RSS may contain legacy HTTP text. Only extract the numeric ID.
    const id =
      /^https?:\/\/www\.rbi\.org\.in\/[Ss]cripts\/BS_PressReleaseDisplay\.aspx\?prid=(\d+)$/.exec(
        value,
      )?.[1];
    if (!id) throw Error("INVALID_RBI_LINK");
    return (
      "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=" + id
    );
  }
  const catalog = /^https?:\/\/www\.data\.gov\.in\/catalog\/([a-z0-9-]+)$/.exec(
    value,
  )?.[1];
  if (!catalog) throw Error("INVALID_CATALOG");
  if (catalogs.has(catalog))
    return "https://www.data.gov.in/catalog/" + catalog;
}

// Metadata only. Never read an embedded href or persist XML, descriptions or HTML.
export function indiaMetadata(body: string, provider: Provider) {
  if (
    Buffer.byteLength(body) > 2_000_000 ||
    /<!\s*(?:doctype|entity)\b/i.test(body)
  )
    throw Error("UNSAFE_XML");
  const parser = new SaxesParser({ xmlns: true });
  const path: string[] = [];
  const records = new Map<string, Record<string, string>>();
  let count = 0,
    items = 0;
  let fields = { title: "", link: "", pubDate: "" };
  parser.on("doctype", () => {
    throw Error("UNSAFE_XML");
  });
  parser.on("opentag", ({ local }) => {
    path.push(local);
    if (++count > 16000 || path.length > 24 || path[0] !== "rss")
      throw Error("INVALID_FEED");
    if (path.join("/") === "rss/channel/item") {
      if (++items > 100) throw Error("INVALID_FEED");
      fields = { title: "", link: "", pubDate: "" };
    }
  });
  function append(value: string) {
    if (path.slice(0, 3).join("/") !== "rss/channel/item") return;
    const key = path[3];
    if (key === "title" || key === "link" || key === "pubDate") {
      if (
        path.length > 4 &&
        !(
          key === "title" &&
          path[4] === "a" &&
          path.length === 5 &&
          provider === "ogd"
        )
      )
        throw Error("INVALID_METADATA");
      fields[key] += value;
      if (fields[key].length > 2000) throw Error("INVALID_METADATA");
    }
  }
  parser.on("text", append);
  parser.on("cdata", append);
  parser.on("closetag", () => {
    if (path.join("/") === "rss/channel/item") {
      const source_url = sourceUrl(provider, fields.link.trim());
      if (source_url) {
        const title = fields.title.replace(/\s+/g, " ").trim();
        const source_stamp = fields.pubDate.trim();
        if (!title || title.length > 600 || /<[a-z!/]/i.test(title))
          throw Error("INVALID_TITLE");
        records.set(source_url, {
          source_url,
          title,
          source_stamp,
          source_day: sourceDay(provider, source_stamp),
        });
      }
    }
    path.pop();
  });
  parser.write(body).close();
  if (!items || !records.size) throw Error("EMPTY_FEED");
  return [...records.values()];
}
