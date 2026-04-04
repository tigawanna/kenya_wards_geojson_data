import type { Database } from "better-sqlite3";
import { readGeoJSON, toMultiPolygonJSON } from "./helpers.js";
import { setupLog } from "../lib/setup-log.js";
import type { WardFeatureCollection } from "../../data/extract/types.js";

function createTable(db: Database): void {
  db.exec("DROP TABLE IF EXISTS wards");

  db.exec(`
    CREATE TABLE wards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ward_code TEXT NOT NULL UNIQUE,
      ward_name TEXT NOT NULL,
      constituency_code INTEGER NOT NULL REFERENCES constituencies(constituency_code),
      county_code INTEGER NOT NULL REFERENCES counties(county_code),
      minx REAL,
      miny REAL,
      maxx REAL,
      maxy REAL,
      geom BLOB
    );
  `);

  try {
    db.exec("SELECT AddGeometryColumn('wards', 'geom', 4326, 'MULTIPOLYGON', 'XY');");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already exists")) throw e;
  }

  try {
    db.exec("SELECT CreateSpatialIndex('wards', 'geom');");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already defined")) throw e;
  }
}

function insertData(db: Database): number {
  const geojson = readGeoJSON<WardFeatureCollection>("wards/wards.geojson");

  const insert = db.prepare(`
    INSERT INTO wards (ward_code, ward_name, constituency_code, county_code, geom)
    VALUES (?, ?, ?, ?, ST_MakeValid(GeomFromGeoJSON(?)))
  `);

  const updateBbox = db.prepare(`
    UPDATE wards
    SET minx = MbrMinX(geom), miny = MbrMinY(geom),
        maxx = MbrMaxX(geom), maxy = MbrMaxY(geom)
    WHERE rowid = last_insert_rowid()
  `);

  const seen = new Set<string>();
  let inserted = 0;
  let skippedDupes = 0;
  let skippedIncomplete = 0;

  const tx = db.transaction(() => {
    for (const f of geojson.features) {
      const { ward_code, ward_name, constituency_code, county_code } = f.properties;

      if (!ward_code || !constituency_code || !county_code) {
        skippedIncomplete++;
        continue;
      }

      if (seen.has(ward_code)) {
        skippedDupes++;
        continue;
      }
      seen.add(ward_code);

      insert.run(
        ward_code,
        ward_name,
        constituency_code,
        county_code,
        toMultiPolygonJSON(f.geometry)
      );
      updateBbox.run();
      inserted++;
    }
  });

  tx();

  if (skippedIncomplete > 0) {
    setupLog(`  Skipped ${skippedIncomplete} wards with missing required fields`);
  }
  if (skippedDupes > 0) {
    setupLog(`  Skipped ${skippedDupes} duplicate ward codes`);
  }

  return inserted;
}

export function seedWards(db: Database): number {
  createTable(db);
  const count = insertData(db);
  setupLog(`Wards: ${count} records inserted`);
  return count;
}
