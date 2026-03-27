import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sql } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import * as schema from "@/drizzle-pg-postgis/lib/schema.js";
import { kenyaWards } from "@/drizzle-pg-postgis/lib/schema.js";
import type { WardQueryDatabase } from "@/drizzle-pg-postgis/pg/ward-queries.js";
import { createPgliteWardTestDb } from "../pglite-test-db.js";

describe("PGlite schema validation", { sequential: true }, () => {
  let db: WardQueryDatabase;
  let close: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    const ctx = await createPgliteWardTestDb();
    db = ctx.db;
    close = ctx.close;
  });

  afterAll(async () => {
    await close?.();
  });

  it("Drizzle schema should match table in the DB", async () => {
    const drizzleTables = Object.keys(schema);

    for (const t of drizzleTables) {
      const drizzleTableObject = schema[t as keyof typeof schema];
      const { name, columns } = getTableConfig(drizzleTableObject);
      const drizzleColumnNames = columns.map((c) => c.name);

      const result = await db.execute(
        sql`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = ${name}`,
      );
      const rows = result.rows as { column_name: string }[];
      const columnsInDbNames = rows.map((r) => r.column_name);

      const onlyInDb = columnsInDbNames.filter((col) => !drizzleColumnNames.includes(col));
      const onlyInDrizzle = drizzleColumnNames.filter((col) => !columnsInDbNames.includes(col));

      expect(onlyInDb.length).toBe(0);
      expect(onlyInDrizzle.length).toBe(0);
      expect(columnsInDbNames.length).toBe(columns.length);
    }
  });

  it("kenya_wards table name matches Drizzle config", () => {
    const { name } = getTableConfig(kenyaWards);
    expect(name).toBe("kenya_wards");
  });
});
