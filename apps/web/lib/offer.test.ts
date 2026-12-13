import { test } from "node:test";
import assert from "node:assert/strict";
import { offerAt, confirmedStep, issueDates } from "./milestones.ts";
import type { Ipo } from "@filing-desk/shared";
const offer = {
  status: "upcoming",
  verified_at: "2026-12-01",
  open_date: "2026-12-08",
  close_date: "2026-12-10",
  allotment_date: "2026-12-12",
  listing_date: "2026-12-14",
} as Ipo;
test("IST windows honour revised dates and never infer post-close events", () => {
  for (const [day, s] of [
    ["07", "upcoming"],
    ["08", "open"],
    ["10", "open"],
    ["11", "closed"],
    ["12", "allotment_awaited"],
    ["19", "allotment_awaited"],
  ])
    assert.equal(offerAt(offer, "2026-12-" + day).status, s);
  assert.equal(
    offerAt(
      { ...offer, status: "closed", close_date: "2026-12-11" },
      "2026-12-11",
    ).status,
    "open",
  );
  assert.equal(
    offerAt({ ...offer, schedule_tentative: true }, "2026-12-21").status,
    "upcoming",
  );
  assert.equal(
    offerAt({ ...offer, verified_at: "" }, "2026-12-21").status,
    "upcoming",
  );
  for (const status of ["allotted", "listing_upcoming", "listed"]) {
    const next = offerAt({ ...offer, status }, "2026-12-21");
    assert.equal(next.status, status);
    assert.equal(confirmedStep(next, "Listing"), status === "listed");
  }
  assert.match(issueDates([offer])[3].title, /unconfirmed/);
});
