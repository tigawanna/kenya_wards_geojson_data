import { wards } from "../schema/index.js";
import { readExtractedGeoJSON, toMultiPolygonGeoJSON, batchInsert } from "./helpers.js";
import type { WardFeatureCollection } from "../../data/extract/types.js";
import type { SeedDb } from "./helpers.js";

const BATCH_SIZE = 100;

interface WardInsertValue {
  wardCode: string;
  wardName: string;
  constituencyCode: number;
  countyCode: number;
  geometry: string;
}

function deduplicateByWardCode(values: WardInsertValue[]): WardInsertValue[] {
  const seen = new Set<string>();
  const unique: WardInsertValue[] = [];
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

export async function seedWards(db: SeedDb): Promise<number> {
  const geojson = readExtractedGeoJSON<WardFeatureCollection>(
    "wards/wards.geojson"
  );

  const raw: WardInsertValue[] = [];
  let skippedIncomplete = 0;

  for (const f of geojson.features) {
    const { ward_code, ward_name, constituency_code, county_code } = f.properties;
    if (!ward_code || !constituency_code || !county_code) {
      skippedIncomplete++;
      continue;
    }
    raw.push({
      wardCode: ward_code,
      wardName: ward_name,
      constituencyCode: constituency_code,
      countyCode: county_code,
      geometry: toMultiPolygonGeoJSON(f.geometry),
    });
  }

  if (skippedIncomplete > 0) {
    console.log(`  Skipped ${skippedIncomplete} wards with missing required fields`);
  }

  const values = deduplicateByWardCode(raw);

  const inserted = await batchInsert(
    values,
    BATCH_SIZE,
    async (batch) => {
      await db.insert(wards).values(batch);
    }
  );

  return inserted;
}
