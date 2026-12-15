import { timingSafeEqual } from "node:crypto";
import { validateBatch } from "./batch.ts";

export const AUTO_PUBLISH_MAX_BYTES = 200_000;
export const AUTO_PUBLISH_MAX_RECORDS = 50;

// The job uses its own secret so it can be rotated or removed without touching the scheduler.
export function autoPublishSecret(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const secret = env.EDITORIAL_PUBLISH_SECRET?.trim() ?? "";
  return secret.length >= 32 ? secret : null;
}

export function authorized(header: string | null, secret: string): boolean {
  const supplied = Buffer.from(header ?? ""),
    expected = Buffer.from("Bearer " + secret);
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

// Same offline checks as the admin import, limited to news records.
export function parseAutoPublishBatch(body: string) {
  if (Buffer.byteLength(body) > AUTO_PUBLISH_MAX_BYTES)
    throw Error("Batch too large");
  const { rows, duplicates } = validateBatch(body);
  if (duplicates) throw Error("Batch contains duplicate URLs");
  if (!rows.length || rows.length > AUTO_PUBLISH_MAX_RECORDS)
    throw Error("Batch must contain 1–50 records");
  rows.forEach((row: { type?: unknown }, i: number) => {
    if (row.type !== "news")
      throw Error(
        `Record ${i + 1}, field type: only news can be published automatically`,
      );
  });
  return rows;
}
