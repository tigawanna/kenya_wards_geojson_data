import { join } from "node:path";
import { sql } from "drizzle-orm";
import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/drizzle-pg-postgis/lib/schema.js";
import { kenyaWards } from "@/drizzle-pg-postgis/lib/schema.js";
import { getSubCounty, wards } from "@/drizzle-pg-postgis/utils/insert_wards.js";
import type { WardQueryDatabase } from "@/drizzle-pg-postgis/pg/ward-queries.js";

export const PGLITE_TEST_SUBSET_COUNTIES = [
  "Nairobi",
  "Kiambu",
  "Machakos",
  "Makueni",
  "Kajiado",
] as const;

const SUBSET_COUNTIES = new Set<string>(PGLITE_TEST_SUBSET_COUNTIES);

function mapWardToRow(ward: (typeof wards)[number]) {
  const subCounty = getSubCounty(ward.ward);
  const { coodinates, ...excWard } = ward;
  const geometry = {
    type: "MultiPolygon",
    coordinates: coodinates,
  };

  return {
    ...excWard,
    id: parseInt(ward.id, 10),
    countyCode: ward.countyCode ? ward.countyCode : -1,
    constituencyCode: ward.constituencyCode ? ward.constituencyCode : -1,
    subCounty: subCounty || "Unknown",
    geometry: JSON.stringify(geometry),
  };
}

export async function createPgliteWardTestDb(): Promise<{
  db: WardQueryDatabase;
  close: () => Promise<void>;
}> {
  const client = new PGlite({
    dataDir: "memory",
    extensions: { postgis },
  });
  await client.waitReady;

  const db = drizzle({
    client,
    schema,
  });

  const migrationsFolder = join(
    process.cwd(),
    "src/drizzle-pg-postgis/pglite/drizzle/migrations",
  );
  await migrate(db, { migrationsFolder });

  await db.execute(sql`TRUNCATE TABLE kenya_wards RESTART IDENTITY CASCADE`);

  const subset = wards.filter((w) => SUBSET_COUNTIES.has(w.county));
  const rows = subset.map(mapWardToRow);
  const seenIds = new Set<number>();
  const uniqueRows = rows.filter((r) => {
    if (seenIds.has(r.id)) {
      return false;
    }
    seenIds.add(r.id);
    return true;
  });
  if (uniqueRows.length > 0) {
    await db.insert(kenyaWards).values(uniqueRows);
  }

  return {
    db,
    close: () => client.close(),
  };
}

export function getPgliteTestWardRowCount(): number {
  const subset = wards.filter((w) => SUBSET_COUNTIES.has(w.county));
  const seenIds = new Set<number>();
  return subset.filter((w) => {
    const id = parseInt(w.id, 10);
    if (seenIds.has(id)) {
      return false;
    }
    seenIds.add(id);
    return true;
  }).length;
}
