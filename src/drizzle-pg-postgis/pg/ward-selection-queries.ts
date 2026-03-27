import { eq, ilike, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { kenyaWards } from "../lib/schema.js";
import type { WardQueryDatabase } from "./ward-queries.js";

export type WardGeometryRow = {
  id: number;
  wardCode: string;
  ward: string;
  county: string;
  countyCode: number;
  subCounty: string | null;
  constituency: string;
  constituencyCode: number;
  geometry: string;
};

export type PartialWard = {
  id?: number;
  wardCode?: string;
  ward?: string;
  county?: string;
  countyCode?: number;
  subCounty?: string | null;
  constituency?: string;
  constituencyCode?: number;
  geometry?: string;
};

const geoJson = sql<string>`ST_AsGeoJSON(${kenyaWards.geometry})`.as("geometry");

const FIELD_MAP: Record<string, AnyPgColumn | SQL> = {
  id: kenyaWards.id,
  wardCode: kenyaWards.wardCode,
  ward: kenyaWards.ward,
  county: kenyaWards.county,
  countyCode: kenyaWards.countyCode,
  subCounty: kenyaWards.subCounty,
  constituency: kenyaWards.constituency,
  constituencyCode: kenyaWards.constituencyCode,
  geometry: geoJson,
};

export async function findWardById(
  db: WardQueryDatabase,
  id: number,
): Promise<WardGeometryRow | null> {
  const result = await db
    .select(FIELD_MAP)
    .from(kenyaWards)
    .where(eq(kenyaWards.id, id))
    .limit(1);
  return result[0] ?? null;
}

export async function findWardByCode(
  db: WardQueryDatabase,
  wardCode: string,
): Promise<WardGeometryRow | null> {
  const result = await db
    .select(FIELD_MAP)
    .from(kenyaWards)
    .where(eq(kenyaWards.wardCode, wardCode))
    .limit(1);
  return result[0] ?? null;
}

export async function findWardsByName(
  db: WardQueryDatabase,
  wardName: string,
): Promise<WardGeometryRow[]> {
  return db
    .select(FIELD_MAP)
    .from(kenyaWards)
    .where(ilike(kenyaWards.ward, `%${wardName}%`));
}

export async function findWardsByCountyPartial(
  db: WardQueryDatabase,
  countyName: string,
  columns: string[] = ["id", "ward", "county"],
): Promise<PartialWard[]> {
  const selectedKeys = columns.filter((c) => Object.hasOwn(FIELD_MAP, c));
  const keys =
    selectedKeys.length > 0 ? selectedKeys : (Object.keys(FIELD_MAP) as string[]);
  const selection = Object.fromEntries(
    keys.map((k) => [k, FIELD_MAP[k as keyof typeof FIELD_MAP]]),
  ) as Record<string, AnyPgColumn | SQL>;
  const result = await db
    .select(selection)
    .from(kenyaWards)
    .where(sql`LOWER(${kenyaWards.county}) = LOWER(${countyName})`);
  return result as PartialWard[];
}
