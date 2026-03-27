import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../lib/schema.js";

export const db = drizzle(process.env.DATABASE_URL, {
  logger: true,
  schema,
});

export type PgDbType = typeof db;
