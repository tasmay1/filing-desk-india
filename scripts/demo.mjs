// Cross-platform, local-only preview with no service credentials or setup files required.
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Choose a TCP port from 1 to 65535.");
}
const child = spawn(
  process.execPath,
  [resolve("node_modules/next/dist/bin/next"), "dev", "--hostname", "127.0.0.1", "--port", String(port)],
  {
    cwd: "apps/web",
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      FILING_DESK_DEMO: "true",
      NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:" + port,
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      CRON_SECRET: "",
      AUTH_GOOGLE_ENABLED: "false",
      SOURCE_ARCHIVE_PATH: "",
    },
  },
);
child.on("exit", (code) => { process.exitCode = code ?? 0; });
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
