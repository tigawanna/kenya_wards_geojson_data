import { defineConfig } from "drizzle-kit";

const pgUrl = process.env.DATABASE_URL;
if (!pgUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/pg.ts",
  out: "./src/drizzle/pg",
  extensionsFilters: ["postgis"],
  dbCredentials: {
    url: pgUrl,
  },
});
