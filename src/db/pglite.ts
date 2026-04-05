import "dotenv/config";
import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../schema/pg.js";

const dataDir = process.env.PGLITE_DATA_URL ?? "./src/data/.pglite";

export const pgliteClient = new PGlite(dataDir, {
  extensions: { postgis },
});

export const db = drizzle({ client: pgliteClient, schema });
export type PgliteDb = typeof db;
