import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { PgDatabase, QueryResultHKT } from "drizzle-orm/pg-core";
import type { AnyPolygonGeometry } from "../../data/extract/types.js";

export type SeedDb = PgDatabase<QueryResultHKT, Record<string, unknown>>;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = resolve(__dirname, "../../data");

export function readExtractedJSON<T>(relativePath: string): T {
  const raw = readFileSync(resolve(DATA_DIR, relativePath), "utf-8");
  return JSON.parse(raw) as T;
}

export function readExtractedGeoJSON<T>(relativePath: string): T {
  const raw = readFileSync(resolve(DATA_DIR, relativePath), "utf-8");
  return JSON.parse(raw) as T;
}

export function toMultiPolygonGeoJSON(geometry: AnyPolygonGeometry): string {
  if (geometry.type === "MultiPolygon") {
    return JSON.stringify(geometry);
  }
  return JSON.stringify({
    type: "MultiPolygon",
    coordinates: [geometry.coordinates],
  });
}

export async function batchInsert<T>(
  items: T[],
  batchSize: number,
  insertFn: (batch: T[]) => Promise<void>
): Promise<number> {
  let inserted = 0;
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    await insertFn(batch);
    inserted += batch.length;
    console.log(`  Inserted ${inserted}/${items.length}`);
  }
  return inserted;
}
