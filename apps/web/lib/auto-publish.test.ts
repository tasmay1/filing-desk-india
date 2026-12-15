import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  autoPublishSecret,
  authorized,
  parseAutoPublishBatch,
} from "./auto-publish.ts";

const record = (over: Record<string, unknown> = {}) => ({
  type: "news",
  source: "pib",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1&reg=3&lang=1",
  title: "Fixture",
  verified: true,
  checkedAt: "2020-01-01T00:00:00Z",
  date: "2020-01-01",
  category: "economy",
  summary: "Summary",
  impact: "Impact",
  ...over,
});

test("secret must be configured and at least 32 characters", () => {
  assert.equal(autoPublishSecret({}), null);
  assert.equal(autoPublishSecret({ EDITORIAL_PUBLISH_SECRET: "short" }), null);
  assert.equal(
    autoPublishSecret({ EDITORIAL_PUBLISH_SECRET: "x".repeat(32) }),
    "x".repeat(32),
  );
});

test("bearer comparison rejects missing and wrong credentials", () => {
  const s = "y".repeat(40);
  assert.equal(authorized(null, s), false);
  assert.equal(authorized("Bearer " + "z".repeat(40), s), false);
  assert.equal(authorized(s, s), false);
  assert.equal(authorized("Bearer " + s, s), true);
});

test("only valid, unique news records pass", () => {
  assert.equal(parseAutoPublishBatch(JSON.stringify([record()])).length, 1);
  assert.throws(() => parseAutoPublishBatch("[]"));
  assert.throws(() => parseAutoPublishBatch("not json"));
  assert.throws(
    () =>
      parseAutoPublishBatch(JSON.stringify([record({ status: "published" })])),
    /field status/,
  );
  assert.throws(
    () =>
      parseAutoPublishBatch(
        JSON.stringify([
          {
            type: "event",
            source: "pib",
            url: record().url,
            title: "Event",
            verified: true,
            checkedAt: "2020-01-01T00:00:00Z",
            date: "2020-01-01",
            key: "k",
            region: "india",
          },
        ]),
      ),
    /only news/,
  );
  assert.throws(() =>
    parseAutoPublishBatch(
      JSON.stringify([record(), record({ title: "Changed" })]),
    ),
  );
  assert.throws(
    () =>
      parseAutoPublishBatch(
        JSON.stringify(
          Array.from({ length: 51 }, (_, i) =>
            record({
              url: `https://www.pib.gov.in/PressReleasePage.aspx?PRID=${i}&reg=3&lang=1`,
            }),
          ),
        ),
      ),
    /1–50/,
  );
});
