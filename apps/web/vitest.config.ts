import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": here("./src"),
      // `server-only` throws outside the Next.js server build; tests run in plain Node.
      "server-only": here("./test/server-only-stub.ts"),
    },
  },
  test: { include: ["src/**/*.test.ts"] },
});
