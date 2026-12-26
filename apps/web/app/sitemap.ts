import { companyIndexable, companyIndex, companyRecords, profileIndexable } from "@/lib/companies";
import { companyFigures } from "@/lib/company-figures";
import { companyReports } from "@/lib/company-reports";
import { companyProfiles } from "@/lib/company-profiles";
import { calculatorPages, calculatorPath } from "@/lib/calculator-pages";
import type { CalculatorKind } from "@filing-desk/shared";
import type { MetadataRoute } from "next";
import { articleIndex, companyTagDesk, publicDesk } from "@/lib/data";
import { canIndex, siteOrigin } from "@/lib/config";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!canIndex() || !origin || !origin.startsWith("https://")) return [];
  const [data, stories, tags] = await Promise.all([publicDesk(), articleIndex(), companyTagDesk()]);
  if (data.state !== "available") throw new Error("Sitemap records unavailable");
  const covered = { ...tags, ipos: data.ipos };
  const { names, keyOf } = companyIndex(covered, companyProfiles);
  const latest = (values: (string | null)[]) => values.filter((v) => v != null).sort().at(-1);
  const updated: Record<string, string | undefined> = {
    "/news": latest(stories.map((a) => a.updated_at)),
    "/ipos": latest(data.ipos.map((i) => i.verified_at)),
    "/filings": latest(data.filings.map((f) => f.verified_at)),
  };
  return [
    ...[
      "/",
      "/news",
      "/ipos",
      "/ipo-subscriptions",
      "/filings",
      "/calendar",
      "/markets",
      "/calculators",
      "/valuation-lab",
      "/dictionary",
      "/companies",
      "/morning-desk",
      "/research",
      "/android",
      "/policies/editorial",
      "/policies/contact",
    ].map((p) => ({ url: new URL(p, origin).href, lastModified: updated[p] })),
    ...(Object.keys(calculatorPages) as CalculatorKind[]).map((kind) => ({
      url: new URL(calculatorPath(kind), origin).href,
    })),
    ...[...names.values()]
      .filter(
        (name) =>
          companyIndexable(companyRecords(covered, name, companyProfiles)) ||
          profileIndexable(companyProfiles.find((p) => p.name === name), companyReports, companyFigures),
      )
      .map((name) => ({
        url: new URL("/companies/" + encodeURIComponent(keyOf(name)), origin).href,
      })),
    ...stories.map((a) => ({
      url: new URL("/news/" + a.slug, origin).href,
      lastModified: a.updated_at,
    })),
    ...data.filings.map((f) => ({
      url: new URL("/filings/" + f.id, origin).href,
      lastModified: f.verified_at,
    })),
    ...data.ipos.map((i) => ({
      url: new URL("/ipos/" + i.slug, origin).href,
      lastModified: i.verified_at,
    })),
  ];
}
