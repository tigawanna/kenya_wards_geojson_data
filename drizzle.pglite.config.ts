import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const pgliteUrl = process.env.PGLITE_DATA_URL;
if (!pgliteUrl) {
  console.error("PGLITE_DATA_URL is not set");
  process.exit(1);
}

export default defineConfig({
  dialect: "postgresql",
  driver: "pglite",
  schema: "./src/schema/pg.ts",
  out: "./src/drizzle/pglite",
  extensionsFilters: ["postgis"],
  dbCredentials: {
    url: pgliteUrl,
  },
});
