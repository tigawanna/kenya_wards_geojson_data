import "dotenv/config";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "../schema/pg.js";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export const db: NodePgDatabase<typeof schema> = drizzle(process.env.DATABASE_URL, { schema });
export type PgDb = typeof db;
