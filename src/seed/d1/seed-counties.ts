import { kenyaCounties } from "../../schema/d1.js";
import { readGeoJSON, toMultiPolygonGeoJSON } from "../helpers.js";
import type { CountyFeatureCollection } from "../../data/extract/types.js";
import type { D1SeedDb } from "./run.js";

export async function seedCounties(
  db: D1SeedDb,
): Promise<Map<number, number>> {
  const geojson = readGeoJSON<CountyFeatureCollection>(
    "counties/counties.geojson",
  );

  const values = geojson.features.map((f) => ({
    name: f.properties.county_name,
    code: f.properties.county_code,
    geometry: toMultiPolygonGeoJSON(f.geometry),
  }));

  const inserted = await db
    .insert(kenyaCounties)
    .values(values)
    .returning({ id: kenyaCounties.id, code: kenyaCounties.code });

  return new Map(inserted.map((r) => [r.code, r.id]));
}
