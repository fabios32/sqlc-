import path from "node:path";
import { config } from "dotenv";
import { defineConfig } from "vitest/config";

// DB-Zugangsdaten der lokalen Übungsdatenbank (erzeugt von `npm run db:setup`)
config({ path: path.resolve(import.meta.dirname, ".env.local"), quiet: true });

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "server-only": path.resolve(import.meta.dirname, "tests/server-only-stub.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 20000,
    hookTimeout: 60000,
    fileParallelism: false,
  },
});
