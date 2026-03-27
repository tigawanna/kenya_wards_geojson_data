import Database from "better-sqlite3";
import type { Database as BetterSqliteType } from "better-sqlite3";
import path from "path";
import fs from "fs";

let spatialiteProbe: boolean | undefined;

export function isSpatialiteAvailable(): boolean {
  if (spatialiteProbe !== undefined) {
    return spatialiteProbe;
  }
  try {
    const db = new Database(":memory:");
    const extPath = process.env.SPATIALITE_PATH ?? "mod_spatialite";
    db.loadExtension(extPath);
    db.close();
    spatialiteProbe = true;
  } catch {
    spatialiteProbe = false;
  }
  return spatialiteProbe;
}

export function initDb(
  name?: string,
  tearDown?: boolean,
): {
  db: BetterSqliteType;
} {
  const basedbPath = `src/data`;
  const dbPath = name ? basedbPath + "/" + name : basedbPath + "/geo_kenya.db";

  if (name === ":memory:") {
    const db = new Database(":memory:");
    return attachSpatiaLite(db);
  }

  if (tearDown && fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }

  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  return attachSpatiaLite(db);
}

function attachSpatiaLite(db: BetterSqliteType): { db: BetterSqliteType } {

  try {
    const extPath = process.env.SPATIALITE_PATH ?? "mod_spatialite";
    db.loadExtension(extPath);
  } catch (error: unknown) {
    db.close();
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `SpatiaLite extension failed to load: ${message}. Install libsqlite3-mod-spatialite or set SPATIALITE_PATH to the module file.`,
    );
  }

  try {
    db.prepare("SELECT InitSpatialMetaData(1)").get();
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    if (!err.message.includes("already exists")) {
      throw err;
    }
  }

  return { db };
}
