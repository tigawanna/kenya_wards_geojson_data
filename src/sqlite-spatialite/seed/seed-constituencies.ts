import type { Database } from "better-sqlite3";
import { readGeoJSON, toMultiPolygonJSON } from "./helpers.js";
import { setupLog } from "../lib/setup-log.js";
import type { ConstituencyFeatureCollection } from "../../data/extract/types.js";

function createTable(db: Database): void {
  db.exec("DROP TABLE IF EXISTS constituencies");

  db.exec(`
    CREATE TABLE constituencies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      constituency_code INTEGER NOT NULL UNIQUE,
      constituency_name TEXT NOT NULL,
      county_code INTEGER NOT NULL REFERENCES counties(county_code),
      geom BLOB
    );
  `);

  try {
    db.exec("SELECT AddGeometryColumn('constituencies', 'geom', 4326, 'MULTIPOLYGON', 'XY');");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already exists")) throw e;
  }

  try {
    db.exec("SELECT CreateSpatialIndex('constituencies', 'geom');");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already defined")) throw e;
  }
}

function insertData(db: Database): number {
  const geojson = readGeoJSON<ConstituencyFeatureCollection>("constituencies/constituencies.geojson");

  const insert = db.prepare(`
    INSERT INTO constituencies (constituency_code, constituency_name, county_code, geom)
    VALUES (?, ?, ?, ST_MakeValid(GeomFromGeoJSON(?)))
  `);

  const tx = db.transaction(() => {
    for (const f of geojson.features) {
      insert.run(
        f.properties.constituency_code,
        f.properties.constituency_name,
        f.properties.county_code,
        toMultiPolygonJSON(f.geometry)
      );
    }
  });

  tx();
  return geojson.features.length;
}

export function seedConstituencies(db: Database): number {
  createTable(db);
  const count = insertData(db);
  setupLog(`Constituencies: ${count} records inserted`);
  return count;
}
