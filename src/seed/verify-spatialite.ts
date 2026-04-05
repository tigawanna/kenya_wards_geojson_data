import Database from "better-sqlite3";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH =
  process.env.SPATIALITE_DB_PATH ??
  resolve(__dirname, "../data/spatialite.db");
const SPATIALITE_EXT = process.env.SPATIALITE_PATH ?? "mod_spatialite";

const sqlite = new Database(DB_PATH);
sqlite.loadExtension(SPATIALITE_EXT);

interface CountRow {
  t: string;
  c: number;
}

interface WardResult {
  ward_code: string;
  ward: string;
  constituency: string;
  county: string;
  distance_m: number;
}

interface ContainmentResult {
  ward_code: string;
  ward: string;
}

interface GeoJsonResult {
  name: string;
  geojson: string;
}

const counts = sqlite
  .prepare(
    `SELECT 'counties' AS t, count(*) AS c FROM kenya_counties
     UNION ALL SELECT 'constituencies', count(*) FROM kenya_constituencies
     UNION ALL SELECT 'wards', count(*) FROM kenya_wards`,
  )
  .all() as CountRow[];
console.log("Row counts:");
console.table(counts);

const sanityChecks = [
  { name: "Nairobi CBD", lat: -1.286389, lng: 36.817223 },
  { name: "Kiambu Town", lat: -1.1697, lng: 36.8295 },
  { name: "Kalama Area", lat: -1.6725, lng: 37.2529 },
] as const;

const nearestStmt = sqlite.prepare(`
  SELECT w.ward_code, w.name AS ward, c.name AS constituency, co.name AS county,
    CAST(ST_Distance(w.geometry, MakePoint(?, ?, 4326), 1) AS INTEGER) AS distance_m
  FROM kenya_wards w
  JOIN kenya_constituencies c ON c.id = w.constituency_id
  JOIN kenya_counties co ON co.id = c.county_id
  WHERE ST_Distance(w.geometry, MakePoint(?, ?, 4326), 1) < 2000
  ORDER BY distance_m
  LIMIT 3
`);

const containsStmt = sqlite.prepare(`
  SELECT w.ward_code, w.name AS ward
  FROM kenya_wards w
  WHERE ST_Contains(w.geometry, MakePoint(?, ?, 4326))
`);

for (const check of sanityChecks) {
  console.log(`\n${check.name} (${check.lat}, ${check.lng}):`);

  const nearest = nearestStmt.all(
    check.lng,
    check.lat,
    check.lng,
    check.lat,
  ) as WardResult[];
  console.log("  Nearest wards:");
  console.table(nearest);

  const containing = containsStmt.all(
    check.lng,
    check.lat,
  ) as ContainmentResult[];
  console.log(
    "  Contains:",
    containing.length > 0 ? containing : "(point on boundary or between wards)",
  );
}

const geojsonSample = sqlite
  .prepare(
    `SELECT name, AsGeoJSON(geometry) AS geojson FROM kenya_wards WHERE ward_code = '1439'`,
  )
  .get() as GeoJsonResult | undefined;

if (geojsonSample) {
  const parsed = JSON.parse(geojsonSample.geojson) as { type: string; coordinates: number[][][] };
  console.log(`\nGeoJSON sample (${geojsonSample.name}):`);
  console.log(`  Type: ${parsed.type}`);
  console.log(`  Rings: ${parsed.coordinates.length}`);
  console.log(
    `  First coord: [${parsed.coordinates[0]?.[0]?.[0]}, ${parsed.coordinates[0]?.[0]?.[1]}]`,
  );
}

sqlite.close();
