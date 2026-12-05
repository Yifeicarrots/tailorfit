import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { defineConfig } from "vitest/config";

// Real-API eval suite, run by people with `npm run eval`. Kept apart from
// vitest.config.ts so `npm test` never calls Claude.

// Passes only the API key from .env.local to the eval, nothing else.
function apiKeyEnv(): Record<string, string> {
  const fromShell = process.env.ANTHROPIC_API_KEY;
  if (fromShell) return { ANTHROPIC_API_KEY: fromShell };
  if (!existsSync(".env.local")) return {};
  const { ANTHROPIC_API_KEY } = parseEnv(readFileSync(".env.local", "utf8"));
  return ANTHROPIC_API_KEY ? { ANTHROPIC_API_KEY } : {};
}

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["evals/**/*.eval.ts"],
    setupFiles: ["./vitest.setup.ts"],
    env: apiKeyEnv(),
    testTimeout: 30 * 60 * 1000,
  },
});
