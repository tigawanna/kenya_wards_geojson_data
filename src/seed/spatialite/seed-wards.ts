import type Database from "better-sqlite3";
import { readGeoJSON, toMultiPolygonGeoJSON } from "../helpers.js";
import type { WardFeatureCollection } from "../../data/extract/types.js";

interface WardRow {
  wardCode: string;
  name: string;
  constituencyId: number;
  geometry: string;
}

function deduplicateByWardCode(values: WardRow[]): WardRow[] {
  const seen = new Set<string>();
  const unique: WardRow[] = [];
  let skippedCount = 0;

  for (const v of values) {
    if (seen.has(v.wardCode)) {
      skippedCount++;
      continue;
    }
    seen.add(v.wardCode);
    unique.push(v);
  }

  if (skippedCount > 0) {
    console.log(`  Skipped ${skippedCount} duplicate ward codes`);
  }

  return unique;
}

export function seedWards(
  sqlite: Database.Database,
  constituencyCodeToId: Map<number, number>,
): number {
  const geojson = readGeoJSON<WardFeatureCollection>("wards/wards.geojson");

  const raw: WardRow[] = [];
  let skippedIncomplete = 0;

  for (const f of geojson.features) {
    const { ward_code, ward_name, constituency_code } = f.properties;
    if (!ward_code || !constituency_code) {
      skippedIncomplete++;
      continue;
    }

    const constituencyId = constituencyCodeToId.get(constituency_code);
    if (constituencyId === undefined) {
      skippedIncomplete++;
      continue;
    }

    raw.push({
      wardCode: ward_code,
      name: ward_name,
      constituencyId,
      geometry: toMultiPolygonGeoJSON(f.geometry),
    });
  }

  if (skippedIncomplete > 0) {
    console.log(
      `  Skipped ${skippedIncomplete} wards with missing required fields`,
    );
  }

  const values = deduplicateByWardCode(raw);

  const stmt = sqlite.prepare(`
    INSERT INTO kenya_wards (ward_code, name, constituency_id, geometry)
    VALUES (?, ?, ?, SetSRID(GeomFromGeoJSON(?), 4326))
  `);

  const insertAll = sqlite.transaction((rows: WardRow[]) => {
    for (const v of rows) {
      stmt.run(v.wardCode, v.name, v.constituencyId, v.geometry);
    }
  });

  insertAll(values);

  return values.length;
}
