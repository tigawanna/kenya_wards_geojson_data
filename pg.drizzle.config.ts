import { defineConfig } from "drizzle-kit";
const pgUrl = process.env.DATABASE_URL;
if(!pgUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/drizzle-pg-postgis/lib/schema.ts",
  out: "./src/drizzle-pg-postgis/pg/drizzle/migrations",
  extensionsFilters: ["postgis"],
  dbCredentials: {
    url: pgUrl,
  },
});
