import "dotenv/config";
import { defineConfig } from "vitest/config";

// Database tests run against their own database, never the one the app uses.
const url = new URL(process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL ?? "postgresql://localhost/hub");
if (!process.env.TEST_DATABASE_URL) url.pathname = "/hub_test";
export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  test: { include: ["tests/**/*.test.ts"], env: { DATABASE_URL: url.href, SESSION_SECRET: "test-secret-test-secret-test-secret", ADMIN_PASSWORD: "test-password" }, globalSetup: "tests/setup.ts", fileParallelism: true, testTimeout: 20_000 },
});
