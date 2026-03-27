import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sql } from "drizzle-orm";
import type { WardQueryDatabase } from "@/drizzle-pg-postgis/pg/ward-queries.js";
import {
  createPgliteWardTestDb,
  getPgliteTestWardRowCount,
} from "../pglite-test-db.js";

describe("PGlite database tables", { sequential: true }, () => {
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

  it("should have kenya_wards table", async () => {
    const result = await db.execute(
      sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'kenya_wards'`,
    );
    const rows = result.rows as { table_name: string }[];
    expect(rows.length).toBe(1);
    expect(rows[0]?.table_name).toBe("kenya_wards");
  });

  it("should have correct columns in kenya_wards table", async () => {
    const result = await db.execute(
      sql`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'kenya_wards' ORDER BY ordinal_position`,
    );
    const rows = result.rows as { column_name: string }[];
    const columnNames = rows.map((r) => r.column_name);

    expect(columnNames).toContain("id");
    expect(columnNames).toContain("ward_code");
    expect(columnNames).toContain("ward");
    expect(columnNames).toContain("county");
    expect(columnNames).toContain("county_code");
    expect(columnNames).toContain("sub_county");
    expect(columnNames).toContain("constituency");
    expect(columnNames).toContain("constituency_code");
    expect(columnNames).toContain("geometry");
  });

  it("should have expected row count for subset counties", async () => {
    const expected = getPgliteTestWardRowCount();
    const result = await db.execute(sql`SELECT COUNT(*)::int AS count FROM kenya_wards`);
    const rows = result.rows as { count: number }[];
    expect(rows[0]?.count).toBe(expected);
  });

  it("should have gist index on geometry", async () => {
    const result = await db.execute(
      sql`SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'kenya_wards'`,
    );
    const rows = result.rows as { indexname: string }[];
    const names = rows.map((r) => r.indexname);
    expect(names.some((n) => n.includes("kenya_wards_geometry"))).toBe(true);
  });
});
