import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  findWardByCode,
  findWardById,
  findWardsByCountyPartial,
  findWardsByName,
  type WardQueryDatabase,
} from "@/drizzle-pg-postgis/pg/ward-selection-queries.js";
import { sql } from "drizzle-orm";
import { kenyaWards } from "@/drizzle-pg-postgis/lib/schema.js";
import { createPgliteWardTestDb } from "../pglite-test-db.js";

describe("PGlite ward selection queries", () => {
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

  describe("findWardById", () => {
    it("should find a ward by its ID", async () => {
      const sample = await db
        .select({ id: kenyaWards.id })
        .from(kenyaWards)
        .limit(1);
      expect(sample[0]).toBeDefined();
      expect(sample[0]?.id).toBeDefined();

      const ward = await findWardById(db, sample[0]!.id);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
      if (ward) {
        expect(ward.id).toBe(sample[0]!.id);
        expect(ward.ward).toBeDefined();
        expect(ward.county).toBeDefined();
        expect(ward.geometry).toBeDefined();
      }
    });

    it("should return null for non-existent ward ID", async () => {
      const ward = await findWardById(db, 999999);
      expect(ward).toBeNull();
    });
  });

  describe("findWardByCode", () => {
    it("should find a ward by its ward code", async () => {
      const sample = await db
        .select({ ward_code: kenyaWards.wardCode })
        .from(kenyaWards)
        .where(sql`${kenyaWards.wardCode} IS NOT NULL`)
        .limit(1);
      expect(sample[0]).toBeDefined();
      expect(sample[0]?.ward_code).toBeDefined();

      const ward = await findWardByCode(db, sample[0]!.ward_code);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
      if (ward) {
        expect(ward.wardCode).toBe(sample[0]!.ward_code);
        expect(ward.ward).toBeDefined();
        expect(ward.county).toBeDefined();
        expect(ward.geometry).toBeDefined();
      }
    });

    it("should return null for non-existent ward code", async () => {
      const ward = await findWardByCode(db, "INVALID001");
      expect(ward).toBeNull();
    });
  });

  describe("findWardsByName", () => {
    it("should find wards by partial name match", async () => {
      const wards = await findWardsByName(db, "Nairobi");

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward.ward.toLowerCase()).toContain("nairobi");
        expect(ward.id).toBeDefined();
        expect(ward.county).toBeDefined();
        expect(ward.geometry).toBeDefined();
      });
    });

    it("should return empty array for non-matching ward name", async () => {
      const wards = await findWardsByName(db, "NonExistentWardName");
      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBe(0);
    });
  });

  describe("findWardsByCountyPartial", () => {
    it("should find wards by county with default column selection", async () => {
      const wards = await findWardsByCountyPartial(db, "Nairobi");

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward.id).toBeDefined();
        expect(ward.ward).toBeDefined();
        expect(ward.county).toBeDefined();
        expect(ward.geometry).toBeUndefined();
      });
    });

    it("should find wards by county with specific column selection", async () => {
      const wards = await findWardsByCountyPartial(db, "Nairobi", [
        "id",
        "ward",
        "geometry",
      ]);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward.id).toBeDefined();
        expect(ward.ward).toBeDefined();
        expect(ward.geometry).toBeDefined();
        expect(ward.county).toBeUndefined();
        expect(ward.countyCode).toBeUndefined();
      });
    });

    it("should handle invalid column names gracefully", async () => {
      const wards = await findWardsByCountyPartial(db, "Nairobi", [
        "id",
        "invalid_column",
        "ward",
      ]);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward.id).toBeDefined();
        expect(ward.ward).toBeDefined();
        expect(
          (ward as Record<string, unknown>).invalid_column,
        ).toBeUndefined();
      });
    });

    it("should return empty array for non-existent county", async () => {
      const wards = await findWardsByCountyPartial(db, "NonExistentCounty");
      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBe(0);
    });
  });
});
