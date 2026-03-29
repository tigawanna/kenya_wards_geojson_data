import "dotenv/config";

import * as schema from "../../lib/schema.js";
import { drizzle } from "drizzle-orm/neon-http";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export const db = drizzle(process.env.DATABASE_URL, {
  // logger: true,
  schema,
});
