import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { seedCounties } from "./seed-counties.js";
import { seedConstituencies } from "./seed-constituencies.js";
import { seedWards } from "./seed-wards.js";

export type PgSeedDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

const TABLES_IN_FK_ORDER = [
  "kenya_mcas",
  "kenya_mps",
  "kenya_governors",
  "kenya_wards",
  "kenya_constituencies",
  "kenya_counties",
  "kenya_parties",
] as const;

export async function runPgSeed(db: PgSeedDb): Promise<void> {
  const start = performance.now();

  console.log("Clearing existing data...");
  for (const table of TABLES_IN_FK_ORDER) {
    await db.execute(sql.raw(`DELETE FROM "${table}"`));
  }

  console.log("Seeding counties...");
  const countyCodeToId = await seedCounties(db);
  console.log(`Counties seeded: ${countyCodeToId.size}`);

  console.log("Seeding constituencies...");
  const constituencyCodeToId = await seedConstituencies(db, countyCodeToId);
  console.log(`Constituencies seeded: ${constituencyCodeToId.size}`);

  console.log("Seeding wards...");
  const wardCount = await seedWards(db, constituencyCodeToId);
  console.log(`Wards seeded: ${wardCount}`);

  const elapsed = ((performance.now() - start) / 1000).toFixed(2);
  console.log(
    `Seed complete in ${elapsed}s — ${countyCodeToId.size} counties, ${constituencyCodeToId.size} constituencies, ${wardCount} wards`,
  );
}
