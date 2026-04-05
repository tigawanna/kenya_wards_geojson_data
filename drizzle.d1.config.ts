import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema/d1.ts",
  out: "./src/drizzle/d1",
});
