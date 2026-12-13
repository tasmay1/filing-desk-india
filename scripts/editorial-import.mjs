// Offline preflight. Database permissions are checked separately in Admin.
import { readFileSync, statSync } from "node:fs";
import { validateBatch } from "../apps/web/lib/batch.ts";
export { validateBatch };
if (import.meta.main) {
  try {
    const path = process.argv[2];
    if (!path || statSync(path).size > 750000) throw Error("Invalid input");
    const { rows, duplicates } = validateBatch(readFileSync(path, "utf8"));
    console.log(
      JSON.stringify({
        mode: "offline",
        records: rows.length,
        duplicates,
        requires: "MFA source dry run",
      }),
    );
  } catch (e) {
    console.error(
      e.message?.startsWith("Record ")
        ? e.message
        : "Invalid or oversized JSON batch",
    );
    process.exitCode = 1;
  }
}
