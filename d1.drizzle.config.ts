import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/d1/schema/administrative.ts",
  out: "./src/d1/drizzle/migrations",
});
