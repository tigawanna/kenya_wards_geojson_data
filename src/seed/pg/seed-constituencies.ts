import { kenyaConstituencies } from "../../schema/pg.js";
import { readGeoJSON, toMultiPolygonGeoJSON } from "../helpers.js";
import type { ConstituencyFeatureCollection } from "../../data/extract/types.js";
import type { PgSeedDb } from "./run.js";

export async function seedConstituencies(
  db: PgSeedDb,
  countyCodeToId: Map<number, number>,
): Promise<Map<number, number>> {
  const geojson = readGeoJSON<ConstituencyFeatureCollection>(
    "constituencies/constituencies.geojson",
  );

  const values = geojson.features.map((f) => {
    const countyId = countyCodeToId.get(f.properties.county_code);
    if (countyId === undefined) {
      throw new Error(
        `County code ${f.properties.county_code} not found for constituency ${f.properties.constituency_name}`,
      );
    }
    return {
      name: f.properties.constituency_name,
      code: f.properties.constituency_code,
      countyId,
      geometry: toMultiPolygonGeoJSON(f.geometry),
    };
  });

  const inserted = await db
    .insert(kenyaConstituencies)
    .values(values)
    .returning({
      id: kenyaConstituencies.id,
      code: kenyaConstituencies.code,
    });

  return new Map(inserted.map((r) => [r.code, r.id]));
}
