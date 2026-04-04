import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const DATA_DIR = resolve(process.cwd(), "src/data");

export function readGeoJSON<T>(relativePath: string): T {
  const raw = readFileSync(resolve(DATA_DIR, relativePath), "utf-8");
  return JSON.parse(raw) as T;
}

export function toMultiPolygonJSON(geometry: { type: string; coordinates: number[][][] | number[][][][] }): string {
  if (geometry.type === "MultiPolygon") {
    return JSON.stringify(geometry);
  }
  return JSON.stringify({
    type: "MultiPolygon",
    coordinates: [geometry.coordinates],
  });
}
