import { counties } from "../schema/index.js";
import { readExtractedGeoJSON, toMultiPolygonGeoJSON } from "./helpers.js";
import type { CountyFeatureCollection } from "../../data/extract/types.js";
import type { SeedDb } from "./helpers.js";

export async function seedCounties(db: SeedDb): Promise<number> {
  const geojson = readExtractedGeoJSON<CountyFeatureCollection>(
    "counties/counties.geojson"
  );

  const values = geojson.features.map((f) => ({
    countyCode: f.properties.county_code,
    countyName: f.properties.county_name,
    geometry: toMultiPolygonGeoJSON(f.geometry),
  }));

  await db.insert(counties).values(values);

  return values.length;
}
