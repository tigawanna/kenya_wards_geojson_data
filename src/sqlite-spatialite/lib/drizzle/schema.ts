import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";
import { type InferSelectModel, sql, relations } from "drizzle-orm";
import { multiPolygon } from "./custom-spatialite-types.js";

export const counties = sqliteTable("counties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  countyCode: integer("county_code").notNull().unique(),
  countyName: text("county_name").notNull(),
  geom: multiPolygon("geom"),
});

export const constituencies = sqliteTable("constituencies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  constituencyCode: integer("constituency_code").notNull().unique(),
  constituencyName: text("constituency_name").notNull(),
  countyCode: integer("county_code")
    .notNull()
    .references(() => counties.countyCode),
  geom: multiPolygon("geom"),
});

export const wards = sqliteTable("wards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  wardCode: text("ward_code").notNull().unique(),
  wardName: text("ward_name").notNull(),
  constituencyCode: integer("constituency_code")
    .notNull()
    .references(() => constituencies.constituencyCode),
  countyCode: integer("county_code")
    .notNull()
    .references(() => counties.countyCode),
  minX: real("minx"),
  minY: real("miny"),
  maxX: real("maxx"),
  maxY: real("maxy"),
  geom: multiPolygon("geom"),
});

export const parties = sqliteTable("parties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  abbreviation: text("abbreviation"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const governors = sqliteTable("governors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  countyCode: integer("county_code")
    .notNull()
    .references(() => counties.countyCode),
  partyId: integer("party_id").references(() => parties.id),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const mps = sqliteTable("mps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  constituencyCode: integer("constituency_code")
    .notNull()
    .references(() => constituencies.constituencyCode),
  partyId: integer("party_id").references(() => parties.id),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const mcas = sqliteTable("mcas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  wardCode: text("ward_code")
    .notNull()
    .references(() => wards.wardCode),
  partyId: integer("party_id").references(() => parties.id),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const wardEvents = sqliteTable("ward_events", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventSource: text("trigger_by", { enum: ["REPLAY", "TRIGGER"] }),
  eventType: text("event_type", { enum: ["INSERT", "UPDATE", "DELETE"] }).notNull(),
  wardId: integer("ward_id"),
  wardCode: text("ward_code"),
  oldData: text("old_data"),
  newData: text("new_data"),
  timestamp: text("timestamp")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  syncStatus: text("sync_status", { enum: ["PENDING", "SYNCED", "FAILED"] })
    .notNull()
    .default("PENDING"),
  syncAttempts: integer("sync_attempts").notNull().default(0),
  lastSyncAttempt: text("last_sync_attempt"),
  errorMessage: text("error_message"),
  clientId: text("client_id"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const wardUpdates = sqliteTable("ward_updates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  version: integer("version").notNull(),
  data: text("data").$type<WardUpdateData[]>().notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  createdBy: text("created_by"),
  description: text("description"),
});

export const countiesRelations = relations(counties, ({ many }) => ({
  constituencies: many(constituencies),
  wards: many(wards),
  governors: many(governors),
}));

export const constituenciesRelations = relations(constituencies, ({ one, many }) => ({
  county: one(counties, {
    fields: [constituencies.countyCode],
    references: [counties.countyCode],
  }),
  wards: many(wards),
  mps: many(mps),
}));

export const wardsRelations = relations(wards, ({ one, many }) => ({
  constituency: one(constituencies, {
    fields: [wards.constituencyCode],
    references: [constituencies.constituencyCode],
  }),
  county: one(counties, {
    fields: [wards.countyCode],
    references: [counties.countyCode],
  }),
  mcas: many(mcas),
}));

export const partiesRelations = relations(parties, ({ many }) => ({
  governors: many(governors),
  mps: many(mps),
  mcas: many(mcas),
}));

export const governorsRelations = relations(governors, ({ one }) => ({
  county: one(counties, {
    fields: [governors.countyCode],
    references: [counties.countyCode],
  }),
  party: one(parties, {
    fields: [governors.partyId],
    references: [parties.id],
  }),
}));

export const mpsRelations = relations(mps, ({ one }) => ({
  constituency: one(constituencies, {
    fields: [mps.constituencyCode],
    references: [constituencies.constituencyCode],
  }),
  party: one(parties, {
    fields: [mps.partyId],
    references: [parties.id],
  }),
}));

export const mcasRelations = relations(mcas, ({ one }) => ({
  ward: one(wards, {
    fields: [mcas.wardCode],
    references: [wards.wardCode],
  }),
  party: one(parties, {
    fields: [mcas.partyId],
    references: [parties.id],
  }),
}));

export interface WardUpdateData {
  id: number;
  data: Partial<WardsSelect>;
  event: "create" | "update" | "delete";
}

export type PartiesSelect = InferSelectModel<typeof parties>;
export type CountiesSelect = InferSelectModel<typeof counties>;
export type ConstituenciesSelect = InferSelectModel<typeof constituencies>;
export type WardsSelect = InferSelectModel<typeof wards>;
export type GovernorsSelect = InferSelectModel<typeof governors>;
export type MpsSelect = InferSelectModel<typeof mps>;
export type McasSelect = InferSelectModel<typeof mcas>;
export type WardEventsSelect = InferSelectModel<typeof wardEvents>;
export type WardUpdatesSelect = InferSelectModel<typeof wardUpdates>;
