import { execFileSync } from "node:child_process";
import type { TestProject } from "vitest/node";

/** Brings the test database to the current schema and content. */
export default function setup(project: TestProject) {
  const url = project.config.env.DATABASE_URL!;
  if (!new URL(url).pathname.endsWith("_test")) throw new Error(`Refusing to run tests on ${new URL(url).pathname}; the name must end in _test`);
  const env = { ...process.env, DATABASE_URL: url };
  execFileSync("npx", ["prisma", "migrate", "deploy"], { env, stdio: "pipe" });
  execFileSync("npx", ["tsx", "scripts/seed.ts", "--force"], { env, stdio: "pipe" });
}
