import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const pgliteUrl = process.env.PGLITE_DATA_URL
if(!pgliteUrl) {
  console.error("PGLITE_DATA_URL is not set");
  process.exit(1);
}
export default defineConfig({
  dialect: "postgresql",
  driver: "pglite",
  schema: "./src/drizzle-pg-postgis/lib/schema.ts",
  out: "./src/drizzle-pg-postgis/pglite/drizzle/migrations",
  extensionsFilters: ["postgis"],
  dbCredentials: {
    url: pgliteUrl,
  },
});
