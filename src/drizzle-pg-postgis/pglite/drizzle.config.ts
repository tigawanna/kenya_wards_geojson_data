import { defineConfig } from "drizzle-kit";

const pgliteUrl =
  process.env.PGLITE_DATA_URL ??
  `file:${process.cwd()}/src/data/pglite`;

export default defineConfig({
  dialect: "postgresql",
  driver: "pglite",
  schema: "./src/drizzle-pg-postgis/lib/schema.ts",
  out: "./src/drizzle-pg-postgis/pglite/drizzle",
  extensionsFilters: ["postgis"],
  dbCredentials: {
    url: pgliteUrl,
  },
});
