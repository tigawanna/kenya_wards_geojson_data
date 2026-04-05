import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { seedCounties } from "./seed-counties.js";
import { seedConstituencies } from "./seed-constituencies.js";
import { seedWards } from "./seed-wards.js";

export type PgSeedDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export async function runPgSeed(db: PgSeedDb): Promise<void> {
  const start = performance.now();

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
