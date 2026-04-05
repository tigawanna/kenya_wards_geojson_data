import Database from "better-sqlite3";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { initSpatialiteTables } from "./spatialite/init-tables.js";
import { runSpatialiteSeed } from "./spatialite/run.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH =
  process.env.SPATIALITE_DB_PATH ??
  resolve(__dirname, "../data/spatialite.db");
const SPATIALITE_EXT = process.env.SPATIALITE_PATH ?? "mod_spatialite";

const sqlite = new Database(DB_PATH);

try {
  sqlite.loadExtension(SPATIALITE_EXT);
} catch (err) {
  console.error(
    `Failed to load SpatiaLite extension "${SPATIALITE_EXT}".`,
  );
  console.error(
    "Set SPATIALITE_PATH to the full path of mod_spatialite if it's not on the default library path.",
  );
  console.error(err);
  process.exit(1);
}

sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

console.log(`SpatiaLite DB: ${DB_PATH}`);

try {
  initSpatialiteTables(sqlite);
  console.log("Tables initialized.");
  runSpatialiteSeed(sqlite);
} catch (err) {
  console.error("SpatiaLite seed failed:", err);
  process.exit(1);
} finally {
  sqlite.close();
}
