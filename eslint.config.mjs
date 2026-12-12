import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default defineConfig([
  { settings: { next: { rootDir: "apps/web/" } } },
  ...next,
  ...ts,
  globalIgnores([
    "**/.next*/**",
    "**/node_modules/**",
    "test-results/**",
    "playwright-report/**",
    "**/next-env.d.ts",
  ]),
]);
