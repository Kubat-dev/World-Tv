import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `prisma generate` must work without a database, e.g. in a Docker build stage.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
