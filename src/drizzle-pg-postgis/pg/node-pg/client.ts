import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../../lib/schema.js";


if(!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export const db = drizzle(process.env.DATABASE_URL, {
  // logger: true,
  schema,
});

export type PgDbType = typeof db;
