import type { SeedDb } from "./helpers.js";
import { seedCounties } from "./seed-counties.js";
import { seedConstituencies } from "./seed-constituencies.js";
import { seedWards } from "./seed-wards.js";

export async function runD1Seed(db: SeedDb): Promise<void> {
  const start = performance.now();

  console.log("Seeding counties...");
  const countyCount = await seedCounties(db);
  console.log(`Counties seeded: ${countyCount}`);

  console.log("Seeding constituencies...");
  const constituencyCount = await seedConstituencies(db);
  console.log(`Constituencies seeded: ${constituencyCount}`);

  console.log("Seeding wards...");
  const wardCount = await seedWards(db);
  console.log(`Wards seeded: ${wardCount}`);

  const elapsed = ((performance.now() - start) / 1000).toFixed(2);
  console.log(
    `D1 seed complete in ${elapsed}s — ${countyCount} counties, ${constituencyCount} constituencies, ${wardCount} wards`
  );
}
