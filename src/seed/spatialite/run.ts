import type Database from "better-sqlite3";
import { seedCounties } from "./seed-counties.js";
import { seedConstituencies } from "./seed-constituencies.js";
import { seedWards } from "./seed-wards.js";

const TABLES_IN_FK_ORDER = [
  "kenya_mcas",
  "kenya_mps",
  "kenya_governors",
  "kenya_wards",
  "kenya_constituencies",
  "kenya_counties",
  "kenya_parties",
] as const;

export function runSpatialiteSeed(sqlite: Database.Database): void {
  const start = performance.now();

  console.log("Clearing existing data...");
  for (const table of TABLES_IN_FK_ORDER) {
    sqlite.exec(`DELETE FROM "${table}"`);
  }

  console.log("Seeding counties...");
  const countyCodeToId = seedCounties(sqlite);
  console.log(`Counties seeded: ${countyCodeToId.size}`);

  console.log("Seeding constituencies...");
  const constituencyCodeToId = seedConstituencies(sqlite, countyCodeToId);
  console.log(`Constituencies seeded: ${constituencyCodeToId.size}`);

  console.log("Seeding wards...");
  const wardCount = seedWards(sqlite, constituencyCodeToId);
  console.log(`Wards seeded: ${wardCount}`);

  const elapsed = ((performance.now() - start) / 1000).toFixed(2);
  console.log(
    `SpatiaLite seed complete in ${elapsed}s — ${countyCodeToId.size} counties, ${constituencyCodeToId.size} constituencies, ${wardCount} wards`,
  );
}
