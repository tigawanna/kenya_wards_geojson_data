import { kenyaWards } from "../../schema/d1.js";
import {
  readGeoJSON,
  toMultiPolygonGeoJSON,
  batchInsert,
} from "../helpers.js";
import type { WardFeatureCollection } from "../../data/extract/types.js";
import type { D1SeedDb } from "./run.js";

const BATCH_SIZE = 100;

interface WardInsertValue {
  wardCode: string;
  name: string;
  constituencyId: number;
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

export async function seedWards(
  db: D1SeedDb,
  constituencyCodeToId: Map<number, number>,
): Promise<number> {
  const geojson = readGeoJSON<WardFeatureCollection>("wards/wards.geojson");

  const raw: WardInsertValue[] = [];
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

  return batchInsert(values, BATCH_SIZE, async (batch) => {
    await db.insert(kenyaWards).values(batch);
  });
}
