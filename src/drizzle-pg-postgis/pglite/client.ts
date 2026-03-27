import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";
import * as pgliteSchema from "../lib/schema.js";

export const pgliteClient = new PGlite({
  extensions: { postgis },
});

export const db = drizzle({
  client: pgliteClient,
  schema: pgliteSchema,
  connection: { dataDir: "./src/data/pglite" },
});

export type PgliteDbType = typeof db;
