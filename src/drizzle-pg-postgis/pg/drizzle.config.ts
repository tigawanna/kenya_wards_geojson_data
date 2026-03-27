import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/drizzle-pg-postgis/lib/schema.ts",
  out: "./src/drizzle-pg-postgis/pg/drizzle",
  extensionsFilters: ["postgis"],
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
