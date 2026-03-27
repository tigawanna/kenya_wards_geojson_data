import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  findWardByPoint,
  findWardSmart,
  findWardsWithinDistance,
  findWardsByCounty,
  findWardsInBoundingBox,
  findNearestWard,
  findAllWardsSimplified,
  type WardQueryDatabase,
} from "@/drizzle-pg-postgis/pg/ward-queries.js";
import { knownLocations } from "@/data/mock-coordinates.js";
import { createPgliteWardTestDb } from "../pglite-test-db.js";

describe("PGlite PostGIS ward queries (comparison)", () => {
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
    knownLocations.slice(0, 2).forEach((location) => {
      it(`should find the correct ward for ${location.name}`, async () => {
        const [lat, lng] = location.coordinates;
        const ward = await findWardByPoint(db, lat, lng);

        expect(ward).toBeDefined();
        expect(ward).not.toBeNull();
        expect(ward?.ward.toLocaleLowerCase()).toBe(location.expected.ward.toLowerCase());
        if (ward) {
          expect(ward.county.toLowerCase()).toBe(location.expected.county.toLowerCase());
        }
      });
    });
  });

  describe("findNearestWard", () => {
    it(`should find the nearest ward for ${knownLocations[2]?.name}`, async () => {
      const loc = knownLocations[2];
      expect(loc).toBeDefined();
      const [lat, lng] = loc!.coordinates;
      const ward = await findNearestWard(db, lat, lng);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
      if (ward) {
        expect(ward.distance).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe("findWardSmart", () => {
    it(`should find the correct ward for ${knownLocations[3]?.name}`, async () => {
      const loc = knownLocations[3];
      expect(loc).toBeDefined();
      const [lat, lng] = loc!.coordinates;
      const ward = await findWardSmart(db, lat, lng);

      expect(ward).toBeDefined();
      expect(ward).not.toBeNull();
    });
  });

  describe("findWardsWithinDistance", () => {
    it(`should find wards within 2000 meters of ${knownLocations[1]?.name}`, async () => {
      const loc = knownLocations[1];
      expect(loc).toBeDefined();
      const [lat, lng] = loc!.coordinates;
      const wards = await findWardsWithinDistance(db, lat, lng, 2000);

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
    it(`should find all wards in ${knownLocations[0]?.expected.county} county`, async () => {
      const county = knownLocations[0]?.expected.county;
      expect(county).toBeDefined();
      const wards = await findWardsByCounty(db, county!);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward.county.toLowerCase()).toBe(county!.toLocaleLowerCase());
      });
    });
  });

  describe("findWardsInBoundingBox", () => {
    it(`should find wards in a bounding box around ${knownLocations[0]?.name}`, async () => {
      const wards = await findWardsInBoundingBox(db, -1.35, 36.7, -1.2, 36.9);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);
    });
  });

  describe("findAllWardsSimplified", () => {
    it("should find all wards with simplified geometry", async () => {
      const wards = await findAllWardsSimplified(db, 0.001);

      expect(wards).toBeDefined();
      expect(Array.isArray(wards)).toBe(true);
      expect(wards.length).toBeGreaterThan(0);

      wards.forEach((ward) => {
        expect(ward).toHaveProperty("geometry");
        expect(typeof ward.geometry).toBe("string");
      });
    });
  });
});
