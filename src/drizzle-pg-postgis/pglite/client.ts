import { postgis } from "@electric-sql/pglite-postgis";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { kenyaWards } from "../lib/schema.js";


export const pgliteClient = new PGlite({
  extensions: { postgis },
});

export const db = drizzle({ client: pgliteClient });

export type PgliteDbType = typeof db;
