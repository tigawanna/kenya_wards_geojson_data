import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { relations, type InferSelectModel } from "drizzle-orm";

export const counties = sqliteTable("counties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  countyCode: integer("county_code").notNull().unique(),
  countyName: text("county_name").notNull(),
  geometry: text("geometry").notNull(),
});

export const constituencies = sqliteTable("constituencies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  constituencyCode: integer("constituency_code").notNull().unique(),
  constituencyName: text("constituency_name").notNull(),
  countyCode: integer("county_code")
    .notNull()
    .references(() => counties.countyCode),
  geometry: text("geometry").notNull(),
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
  geometry: text("geometry").notNull(),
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

export type CountySelect = InferSelectModel<typeof counties>;
export type ConstituencySelect = InferSelectModel<typeof constituencies>;
export type WardSelect = InferSelectModel<typeof wards>;
export type PartySelect = InferSelectModel<typeof parties>;
export type GovernorSelect = InferSelectModel<typeof governors>;
export type MpSelect = InferSelectModel<typeof mps>;
export type McaSelect = InferSelectModel<typeof mcas>;
