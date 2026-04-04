import { pgTable, serial, integer, text, varchar, index, uniqueIndex, boolean, customType } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

const multiPolygon = customType<{ data: string }>({
  dataType() {
    return "geometry(MultiPolygon, 4326)";
  },
});

export const counties = pgTable(
  "counties",
  {
    id: serial("id").primaryKey(),
    countyCode: integer("county_code").notNull().unique(),
    countyName: text("county_name").notNull(),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    index("counties_geometry_gix").using("gist", t.geometry),
    uniqueIndex("counties_code_idx").on(t.countyCode),
  ]
);

export const constituencies = pgTable(
  "constituencies",
  {
    id: serial("id").primaryKey(),
    constituencyCode: integer("constituency_code").notNull().unique(),
    constituencyName: text("constituency_name").notNull(),
    countyCode: integer("county_code")
      .notNull()
      .references(() => counties.countyCode),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    index("constituencies_geometry_gix").using("gist", t.geometry),
    uniqueIndex("constituencies_code_idx").on(t.constituencyCode),
    index("constituencies_county_code_idx").on(t.countyCode),
  ]
);

export const wards = pgTable(
  "wards",
  {
    id: serial("id").primaryKey(),
    wardCode: varchar("ward_code", { length: 10 }).notNull().unique(),
    wardName: text("ward_name").notNull(),
    constituencyCode: integer("constituency_code")
      .notNull()
      .references(() => constituencies.constituencyCode),
    countyCode: integer("county_code")
      .notNull()
      .references(() => counties.countyCode),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    index("wards_geometry_gix").using("gist", t.geometry),
    uniqueIndex("wards_code_idx").on(t.wardCode),
    index("wards_constituency_code_idx").on(t.constituencyCode),
    index("wards_county_code_idx").on(t.countyCode),
  ]
);

export const parties = pgTable(
  "parties",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull().unique(),
    abbreviation: varchar("abbreviation", { length: 20 }),
    active: boolean("active").notNull().default(true),
  },
  (t) => [
    uniqueIndex("parties_name_idx").on(t.name),
  ]
);

export const governors = pgTable(
  "governors",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    countyCode: integer("county_code")
      .notNull()
      .references(() => counties.countyCode),
    partyId: integer("party_id").references(() => parties.id),
    active: boolean("active").notNull().default(true),
  },
  (t) => [
    index("governors_county_code_idx").on(t.countyCode),
    index("governors_party_id_idx").on(t.partyId),
    index("governors_active_idx").on(t.active),
  ]
);

export const mps = pgTable(
  "mps",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    constituencyCode: integer("constituency_code")
      .notNull()
      .references(() => constituencies.constituencyCode),
    partyId: integer("party_id").references(() => parties.id),
    active: boolean("active").notNull().default(true),
  },
  (t) => [
    index("mps_constituency_code_idx").on(t.constituencyCode),
    index("mps_party_id_idx").on(t.partyId),
    index("mps_active_idx").on(t.active),
  ]
);

export const mcas = pgTable(
  "mcas",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    wardCode: varchar("ward_code", { length: 10 })
      .notNull()
      .references(() => wards.wardCode),
    partyId: integer("party_id").references(() => parties.id),
    active: boolean("active").notNull().default(true),
  },
  (t) => [
    index("mcas_ward_code_idx").on(t.wardCode),
    index("mcas_party_id_idx").on(t.partyId),
    index("mcas_active_idx").on(t.active),
  ]
);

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
