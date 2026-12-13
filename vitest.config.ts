import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    exclude: [...configDefaults.exclude, "evals/**", "e2e/**"],
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      // lib/ is under strict TDD; UI components are not (see CLAUDE.md).
      include: ["lib/**/*.ts"],
      exclude: ["lib/**/*.test.ts"],
      reporter: ["text-summary", "text", "json-summary"],
      // Just under current coverage (lines 98.62, branches 95.75,
      // functions 100, statements 98.79) so a real drop fails CI.
      thresholds: {
        lines: 98,
        functions: 99,
        branches: 95,
        statements: 98,
      },
    },
  },
});
