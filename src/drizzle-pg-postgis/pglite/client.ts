import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";
import * as pgliteSchema from "../lib/schema.js";

export const pgliteClient = new PGlite("./src/data/.pglite", {
  extensions: { postgis },
});

export const db = drizzle({
  client: pgliteClient,
  schema: pgliteSchema,
});

export type PgliteDbType = typeof db;
