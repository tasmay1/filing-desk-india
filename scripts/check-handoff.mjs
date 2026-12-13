// Read the PR's Git objects, never run a file from the financial research branch.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { validateBatch } from "../apps/web/lib/batch.ts";
const [base, head] = process.argv.slice(2);
if (![base, head].every((x) => /^[0-9a-f]{40}$/.test(x)))
  throw Error("Two commit IDs required");
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 2_000_000 });
const changed = git(
  "diff",
  "--name-only",
  "--diff-filter=AMR",
  "-z",
  base + "..." + head,
)
  .split("\0")
  .filter(Boolean);
if (changed.length > 250) throw Error("Split the review into smaller batches");
const warnings = [];
let registry = false,
  batches = 0;
function contents(name) {
  const obj = head + ":" + name;
  const size = Number(git("cat-file", "-s", obj));
  if (!size || size > 750000) throw Error("Invalid file size");
  return git("cat-file", "blob", obj);
}
for (const name of ["DATA_HANDOFF.md", "DATA_PROGRESS.md"]) {
  try {
    const doc = contents(name);
    if (!doc.trim()) throw Error();
    console.log(name, createHash("sha256").update(doc).digest("hex"));
  } catch {
    warnings.push("Missing or empty " + name);
  }
}
for (const name of changed) {
  if (!/\.json$/i.test(name)) continue;
  try {
    const raw = contents(name),
      parsed = JSON.parse(raw);
    if (/permission|registry|sources?([_.-]|$)/i.test(name)) {
      registry = true;
      console.log(
        "Source registry requires permission review",
        createHash("sha256").update(raw).digest("hex"),
      );
    } else if (Array.isArray(parsed)) {
      const result = validateBatch(raw);
      batches++;
      console.log(
        "Batch digest",
        createHash("sha256").update(raw).digest("hex"),
        "records",
        result.rows.length,
        "duplicates",
        result.duplicates,
      );
    } else warnings.push("JSON mapping required");
  } catch {
    warnings.push(
      "JSON validation failed. Inspect file " +
        (changed.indexOf(name) + 1) +
        " in the changed file list.",
    );
  }
}
if (!registry)
  warnings.push("Check source registry and permission records manually");
if (!batches) warnings.push("No directly compatible JSON batches");
console.log(
  "Head",
  head,
  "No database writes or approvals. Check source scope, review evidence and run the MFA dry run before importing.",
);
for (const warning of new Set(warnings)) console.log("::warning::" + warning);
if (warnings.length) process.exitCode = 1;
