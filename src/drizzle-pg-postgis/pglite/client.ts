import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";


export const pgliteClient = new PGlite({
  extensions: { postgis },
});

export const db = drizzle({ client: pgliteClient });

export type PgliteDbType = typeof db;
