import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as shapefile from "shapefile";
import type {
  ConstituencyFeatureCollection,
  ConstituencyRecord,
  CountyRecord,
  CountyFeature,
  CountyFeatureCollection,
  CountyShapefileProperties,
  AnyPolygonGeometry,
  WardSourceFeatureCollection,
  WardFeature,
  WardFeatureCollection,
  WardRecord,
} from "./types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CONSTITUENCIES_SOURCE = resolve(__dirname, "../source/constituencies");
const COUNTIES_SOURCE = resolve(__dirname, "../source/counties");
const WARDS_SOURCE = resolve(__dirname, "../wards_geojson.ts");
const CONSTITUENCIES_OUT = resolve(__dirname, "../constituencies");
const COUNTIES_OUT = resolve(__dirname, "../counties");
const WARDS_OUT = resolve(__dirname, "../wards");

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
}

function readConstituenciesGeoJSON(): ConstituencyFeatureCollection {
  const raw = readFileSync(resolve(CONSTITUENCIES_SOURCE, "constituencies.geojson"), "utf-8");
  return JSON.parse(raw) as ConstituencyFeatureCollection;
}

function filterValidConstituencies(
  fc: ConstituencyFeatureCollection
): ConstituencyFeatureCollection {
  const valid = fc.features.filter(
    (f) => f.properties.constituency_code > 0 && f.properties.constituency_name !== ""
  );
  return { type: "FeatureCollection", features: valid };
}

function extractConstituencyRecords(fc: ConstituencyFeatureCollection): ConstituencyRecord[] {
  return fc.features
    .map((f) => ({
      constituency_code: f.properties.constituency_code,
      constituency_name: f.properties.constituency_name,
      county_name: f.properties.county_name,
      county_code: f.properties.county_code,
    }))
    .sort((a, b) => a.constituency_code - b.constituency_code);
}

async function readCountiesFromShapefile(): Promise<{
  geojson: CountyFeatureCollection;
  records: CountyRecord[];
}> {
  const source = await shapefile.open(
    resolve(COUNTIES_SOURCE, "counties.shp"),
    resolve(COUNTIES_SOURCE, "counties.dbf")
  );

  const features: CountyFeature[] = [];
  const records: CountyRecord[] = [];

  let result = await source.read();
  while (!result.done) {
    const props = result.value.properties as CountyShapefileProperties;
    const geometry = result.value.geometry as AnyPolygonGeometry;

    if (props.COUNTY_COD > 0) {
      features.push({
        type: "Feature",
        properties: {
          county_code: props.COUNTY_COD,
          county_name: props.COUNTY_NAM,
        },
        geometry,
      });

      records.push({
        county_code: props.COUNTY_COD,
        county_name: props.COUNTY_NAM,
      });
    }

    result = await source.read();
  }

  features.sort((a, b) => a.properties.county_code - b.properties.county_code);
  records.sort((a, b) => a.county_code - b.county_code);

  return {
    geojson: { type: "FeatureCollection", features },
    records,
  };
}

async function extractWards(): Promise<{
  geojson: WardFeatureCollection;
  records: WardRecord[];
}> {
  const { WARDS_GEOJSON } = await import(WARDS_SOURCE) as {
    WARDS_GEOJSON: WardSourceFeatureCollection;
  };

  console.log(`Total ward features in source: ${WARDS_GEOJSON.features.length}`);

  const features: WardFeature[] = [];
  const records: WardRecord[] = [];

  for (const f of WARDS_GEOJSON.features) {
    const wardCode = f.properties.wardcode;
    if (!wardCode || wardCode === "0") continue;

    const props = {
      ward_code: wardCode,
      ward_name: f.properties.ward,
      county_code: f.properties.countycode,
      county_name: f.properties.county,
      constituency_code: f.properties.constcode,
      constituency_name: f.properties.const,
    };

    features.push({
      type: "Feature",
      properties: props,
      geometry: f.geometry,
    });

    records.push({ ...props });
  }

  features.sort((a, b) => a.properties.ward_code.localeCompare(b.properties.ward_code));
  records.sort((a, b) => a.ward_code.localeCompare(b.ward_code));

  return {
    geojson: { type: "FeatureCollection", features },
    records,
  };
}

function writeJSON(filepath: string, data: unknown): void {
  writeFileSync(filepath, JSON.stringify(data, null, 2), "utf-8");
  console.log(`Written: ${filepath}`);
}

function writeGeoJSON(filepath: string, data: unknown): void {
  writeFileSync(filepath, JSON.stringify(data), "utf-8");
  console.log(`Written: ${filepath}`);
}

async function main(): Promise<void> {
  console.log("Reading source constituencies GeoJSON...");
  const rawGeoJSON = readConstituenciesGeoJSON();
  console.log(`Total features in source: ${rawGeoJSON.features.length}`);

  console.log("Filtering out invalid entries...");
  const cleanGeoJSON = filterValidConstituencies(rawGeoJSON);
  console.log(`Valid constituency features: ${cleanGeoJSON.features.length}`);

  ensureDir(CONSTITUENCIES_OUT);
  ensureDir(COUNTIES_OUT);
  ensureDir(WARDS_OUT);

  const constituencyRecords = extractConstituencyRecords(cleanGeoJSON);
  writeJSON(resolve(CONSTITUENCIES_OUT, "constituencies.json"), constituencyRecords);
  writeGeoJSON(resolve(CONSTITUENCIES_OUT, "constituencies.geojson"), cleanGeoJSON);
  console.log(`Constituencies: ${constituencyRecords.length} records`);

  console.log("Reading counties from shapefile...");
  const { geojson: countyGeoJSON, records: countyRecords } = await readCountiesFromShapefile();
  writeJSON(resolve(COUNTIES_OUT, "counties.json"), countyRecords);
  writeGeoJSON(resolve(COUNTIES_OUT, "counties.geojson"), countyGeoJSON);
  console.log(`Counties: ${countyRecords.length} records`);

  console.log("Extracting wards...");
  const { geojson: wardGeoJSON, records: wardRecords } = await extractWards();
  writeJSON(resolve(WARDS_OUT, "wards.json"), wardRecords);
  writeGeoJSON(resolve(WARDS_OUT, "wards.geojson"), wardGeoJSON);
  console.log(`Wards: ${wardRecords.length} records`);

  console.log("Extraction complete.");
}

main();
