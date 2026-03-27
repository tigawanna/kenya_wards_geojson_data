import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  findWardByPoint,
  findWardSmart,
  findNearestWard,
  findWardsWithinDistance,
  findWardsByCounty,
  findWardsInBoundingBox,
  type WardQueryDatabase,
} from "@/drizzle-pg-postgis/pg/ward-queries.js";
import { createPgliteWardTestDb } from "../pglite-test-db.js";

describe("PostgreSQL PostGIS ward queries (PGlite)", () => {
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

  describe("findWardByPoint", () => {
    it("should find the correct ward for Nairobi coordinates", async () => {
      const [nairobiLat, nairobiLng] = [-1.286389, 36.817223];
      const ward = await findWardByPoint(db, nairobiLat, nairobiLng);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
      if (ward) {
        expect(ward.county.toLowerCase()).toBe("nairobi");
      }
    });

    it("should find the correct ward for Kiambu coordinates", async () => {
      const [kiambuLat, kiambuLng] = [-1.16972893282049, 36.82946781044468];
      const ward = await findWardByPoint(db, kiambuLat, kiambuLng);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
      if (ward) {
        expect(ward.county.toLowerCase()).toBe("kiambu");
      }
    });
  });

  describe("findNearestWard", () => {
    it("should find the nearest ward for Kalama coordinates", async () => {
      const [kalamaLat, kalamaLng] = [-1.6725405427262028, 37.25285675999058];
      const ward = await findNearestWard(db, kalamaLat, kalamaLng);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
      if (ward) {
        expect(ward.distance).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe("findWardSmart", () => {
    it("should find the correct ward for Machakos coordinates", async () => {
      const [machakosLat, machakosLng] = [-0.8540481379611513, 37.69510191590412];
      const ward = await findWardSmart(db, machakosLat, machakosLng);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
    });
  });

  describe("findWardsWithinDistance", () => {
    it("should find wards within 2000 meters of Kiambu coordinates", async () => {
      const [kiambuLat, kiambuLng] = [-1.16972893282049, 36.82946781044468];
      const wards = await findWardsWithinDistance(db, kiambuLat, kiambuLng, 2000);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward).toHaveProperty("distance");
        expect(ward.distance).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe("findWardsByCounty", () => {
    it("should find all wards in Nairobi county", async () => {
      const wards = await findWardsByCounty(db, "Nairobi");

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward.county.toLowerCase()).toBe("nairobi");
      });
    });
  });

  describe("findWardsInBoundingBox", () => {
    it("should find wards in a bounding box around Nairobi", async () => {
      const wards = await findWardsInBoundingBox(db, -1.35, 36.7, -1.2, 36.9);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);
    });
  });
});
