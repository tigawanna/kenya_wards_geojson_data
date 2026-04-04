import type { Database } from "better-sqlite3";
import { readGeoJSON, toMultiPolygonJSON } from "./helpers.js";
import { setupLog } from "../lib/setup-log.js";
import type { CountyFeatureCollection } from "../../data/extract/types.js";

function createTable(db: Database): void {
  db.exec("DROP TABLE IF EXISTS counties");

  db.exec(`
    CREATE TABLE counties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      county_code INTEGER NOT NULL UNIQUE,
      county_name TEXT NOT NULL,
      geom BLOB
    );
  `);

  try {
    db.exec("SELECT AddGeometryColumn('counties', 'geom', 4326, 'MULTIPOLYGON', 'XY');");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already exists")) throw e;
  }

  try {
    db.exec("SELECT CreateSpatialIndex('counties', 'geom');");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already defined")) throw e;
  }
}

function insertData(db: Database): number {
  const geojson = readGeoJSON<CountyFeatureCollection>("counties/counties.geojson");

  const insert = db.prepare(`
    INSERT INTO counties (county_code, county_name, geom)
    VALUES (?, ?, ST_MakeValid(GeomFromGeoJSON(?)))
  `);

  const tx = db.transaction(() => {
    for (const f of geojson.features) {
      insert.run(
        f.properties.county_code,
        f.properties.county_name,
        toMultiPolygonJSON(f.geometry)
      );
    }
  });

  tx();
  return geojson.features.length;
}

export function seedCounties(db: Database): number {
  createTable(db);
  const count = insertData(db);
  setupLog(`Counties: ${count} records inserted`);
  return count;
}
