import data from "./listed-companies.json" with { type: "json" };
import { companyKey } from "./companies.ts";

/**
 * Companies whose registration number marks them as listed, from the GLEIF register (CC0).
 * Server use only: the list is about 440 KB. Rebuild with scripts/build-listed-companies.py.
 */
export type ListedCompany = {
  name: string;
  /** Empty for banks and insurers created by statute. */
  cin: string;
  city: string;
  state: string;
  lei: string;
};
export const listedAsOf = data.asOf;
export const listedCompanies = new Map<string, ListedCompany>(
  (data.companies as string[][]).map(([name, cin, city, state, lei]) => [
    companyKey(name),
    { name, cin, city, state, lei },
  ]),
);
export const incorporated = (cin: string) => /^L\d{5}[A-Z]{2}(\d{4})/.exec(cin)?.[1] ?? null;
export const firstLetter = (name: string) =>
  /^[a-z]/i.test(name) ? name[0].toUpperCase() : "0-9";
export const letters = ["0-9", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
