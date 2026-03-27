import { getTableColumns, sql } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres/session";
import type { PgliteQueryResultHKT } from "drizzle-orm/pglite/session";
import * as wardSchema from "../lib/schema.js";
import { kenyaWards } from "../lib/schema.js";

export type WardQueryDatabase =
  | PgDatabase<NodePgQueryResultHKT, typeof wardSchema>
  | PgDatabase<PgliteQueryResultHKT, typeof wardSchema>;

export async function findWardByPoint(
  db: WardQueryDatabase,
  latitude: number,
  longitude: number,
) {
  const point = sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)`;

  const result = await db
    .select({
      ...getTableColumns(kenyaWards),
    })
    .from(kenyaWards)
    .where(sql`ST_Contains(${kenyaWards.geometry}, ${point})`)
    .limit(1);

  return result[0] || null;
}

export async function findNearestWard(
  db: WardQueryDatabase,
  latitude: number,
  longitude: number,
) {
  const point = sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)`;

  const result = await db
    .select({
      ...getTableColumns(kenyaWards),
      distance: sql<number>`ST_Distance(${kenyaWards.geometry}, ${point})`.as(
        "distance",
      ),
    })
    .from(kenyaWards)
    .orderBy(sql`${kenyaWards.geometry} <-> ${point}`)
    .limit(1);

  return result[0] || null;
}

export async function findWardsWithinDistance(
  db: WardQueryDatabase,
  latitude: number,
  longitude: number,
  distanceMeters: number = 1000,
) {
  const point = sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)`;

  const result = await db
    .select({
      ...getTableColumns(kenyaWards),
      distance: sql<number>`ST_Distance(${kenyaWards.geometry}, ${point})`.as(
        "distance",
      ),
    })
    .from(kenyaWards)
    .where(sql`ST_DWithin(${kenyaWards.geometry}, ${point}, ${distanceMeters})`)
    .orderBy(sql`${kenyaWards.geometry} <-> ${point}`);

  return result;
}

export async function findWardSmart(
  db: WardQueryDatabase,
  latitude: number,
  longitude: number,
) {
  let ward = await findWardByPoint(db, latitude, longitude);

  if (!ward) {
    ward = await findNearestWard(db, latitude, longitude);
  }

  return ward;
}

export async function findWardsByCounty(db: WardQueryDatabase, countyName: string) {
  const result = await db
    .select()
    .from(kenyaWards)
    .where(sql`LOWER(${kenyaWards.county}) = LOWER(${countyName})`);

  return result;
}

export async function findWardsInBoundingBox(
  db: WardQueryDatabase,
  minLat: number,
  minLng: number,
  maxLat: number,
  maxLng: number,
) {
  const envelope = sql`ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326)`;

  const result = await db
    .select()
    .from(kenyaWards)
    .where(sql`ST_Intersects(${kenyaWards.geometry}, ${envelope})`);

  return result;
}

export async function findAllWardsSimplified(
  db: WardQueryDatabase,
  tolerance: number = 0.001,
) {
  const result = await db
    .select({
      id: kenyaWards.id,
      wardCode: kenyaWards.wardCode,
      ward: kenyaWards.ward,
      county: kenyaWards.county,
      countyCode: kenyaWards.countyCode,
      subCounty: kenyaWards.subCounty,
      constituency: kenyaWards.constituency,
      constituencyCode: kenyaWards.constituencyCode,
      geometry: sql<string>`ST_AsGeoJSON(ST_Simplify(${kenyaWards.geometry}::geometry, ${tolerance}))`.as(
        "geometry",
      ),
    })
    .from(kenyaWards);

  return result;
}
