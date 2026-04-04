import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runD1Seed } from "./run.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, "../../data/d1-local.db");
const MIGRATIONS_PATH = resolve(__dirname, "../drizzle/migrations");

const sqlite = new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

const db = drizzle({ client: sqlite });

console.log(`D1 local DB: ${DB_PATH}`);

try {
  migrate(db, { migrationsFolder: MIGRATIONS_PATH });
  console.log("Migrations applied.");

  await runD1Seed(db);
} catch (err) {
  console.error("D1 seed failed:", err);
  process.exit(1);
} finally {
  sqlite.close();
}
