import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `prisma generate` needs no database, so it must not fail on a fresh clone or CI without .env.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
