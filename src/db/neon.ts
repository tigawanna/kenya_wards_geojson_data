import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../schema/pg.js";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export const db = drizzle(process.env.DATABASE_URL, { schema });
