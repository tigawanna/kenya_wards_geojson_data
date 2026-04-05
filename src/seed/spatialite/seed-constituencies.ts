import type Database from "better-sqlite3";
import { readGeoJSON, toMultiPolygonGeoJSON } from "../helpers.js";
import type { ConstituencyFeatureCollection } from "../../data/extract/types.js";

export function seedConstituencies(
  sqlite: Database.Database,
  countyCodeToId: Map<number, number>,
): Map<number, number> {
  const geojson = readGeoJSON<ConstituencyFeatureCollection>(
    "constituencies/constituencies.geojson",
  );

  const stmt = sqlite.prepare(`
    INSERT INTO kenya_constituencies (name, code, county_id, geometry)
    VALUES (?, ?, ?, SetSRID(GeomFromGeoJSON(?), 4326))
  `);

  const insertAll = sqlite.transaction(
    (features: ConstituencyFeatureCollection["features"]) => {
      for (const f of features) {
        const countyId = countyCodeToId.get(f.properties.county_code);
        if (countyId === undefined) {
          throw new Error(
            `County code ${f.properties.county_code} not found for constituency ${f.properties.constituency_name}`,
          );
        }
        stmt.run(
          f.properties.constituency_name,
          f.properties.constituency_code,
          countyId,
          toMultiPolygonGeoJSON(f.geometry),
        );
      }
    },
  );

  insertAll(geojson.features);

  const rows = sqlite
    .prepare("SELECT id, code FROM kenya_constituencies")
    .all() as { id: number; code: number }[];

  return new Map(rows.map((r) => [r.code, r.id]));
}
