import { constituencies } from "../schema/index.js";
import { readExtractedGeoJSON, toMultiPolygonGeoJSON } from "./helpers.js";
import type { ConstituencyFeatureCollection } from "../../data/extract/types.js";
import type { SeedDb } from "./helpers.js";

export async function seedConstituencies(db: SeedDb): Promise<number> {
  const geojson = readExtractedGeoJSON<ConstituencyFeatureCollection>(
    "constituencies/constituencies.geojson"
  );

  const values = geojson.features.map((f) => ({
    constituencyCode: f.properties.constituency_code,
    constituencyName: f.properties.constituency_name,
    countyCode: f.properties.county_code,
    geometry: toMultiPolygonGeoJSON(f.geometry),
  }));

  await db.insert(constituencies).values(values);

  return values.length;
}
