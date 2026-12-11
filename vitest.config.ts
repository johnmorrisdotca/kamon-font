import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["scripts/codepoint-map.ts", "scripts/font.ts", "scripts/outlines.ts", "demo/catalogue.ts"],
      reporter: ["text"],
      thresholds: { statements: 86, branches: 83, functions: 86, lines: 92 },
    },
  },
});
