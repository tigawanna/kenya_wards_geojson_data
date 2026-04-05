import type Database from "better-sqlite3";
import { readGeoJSON, toMultiPolygonGeoJSON } from "../helpers.js";
import type { CountyFeatureCollection } from "../../data/extract/types.js";

export function seedCounties(sqlite: Database.Database): Map<number, number> {
  const geojson = readGeoJSON<CountyFeatureCollection>(
    "counties/counties.geojson",
  );

  const stmt = sqlite.prepare(`
    INSERT INTO kenya_counties (name, code, geometry)
    VALUES (?, ?, SetSRID(GeomFromGeoJSON(?), 4326))
  `);

  const insertAll = sqlite.transaction(
    (features: CountyFeatureCollection["features"]) => {
      for (const f of features) {
        stmt.run(
          f.properties.county_name,
          f.properties.county_code,
          toMultiPolygonGeoJSON(f.geometry),
        );
      }
    },
  );

  insertAll(geojson.features);

  const rows = sqlite
    .prepare("SELECT id, code FROM kenya_counties")
    .all() as { id: number; code: number }[];

  return new Map(rows.map((r) => [r.code, r.id]));
}
