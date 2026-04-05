import { sqliteTable, integer, text, customType } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

const spatialiteMultiPolygon = customType<{ data: Buffer }>({
  dataType() {
    return "BLOB";
  },
});

export const kenyaCounties = sqliteTable("kenya_counties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  code: integer("code").notNull().unique(),
  geometry: spatialiteMultiPolygon("geometry").notNull(),
});

export const kenyaConstituencies = sqliteTable("kenya_constituencies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  code: integer("code").notNull().unique(),
  countyId: integer("county_id")
    .notNull()
    .references(() => kenyaCounties.id),
  geometry: spatialiteMultiPolygon("geometry").notNull(),
});

export const kenyaWards = sqliteTable("kenya_wards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  wardCode: text("ward_code").notNull().unique(),
  name: text("name").notNull(),
  constituencyId: integer("constituency_id")
    .notNull()
    .references(() => kenyaConstituencies.id),
  subCounty: text("sub_county"),
  geometry: spatialiteMultiPolygon("geometry").notNull(),
});

export const kenyaParties = sqliteTable("kenya_parties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  code: integer("code").notNull().unique(),
});

export const kenyaGovernors = sqliteTable("kenya_governors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  countyId: integer("county_id")
    .notNull()
    .references(() => kenyaCounties.id),
  partyId: integer("party_id")
    .notNull()
    .references(() => kenyaParties.id),
  fromDate: text("from_date"),
  toDate: text("to_date"),
});

export const kenyaMPs = sqliteTable("kenya_mps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  constituencyId: integer("constituency_id")
    .notNull()
    .references(() => kenyaConstituencies.id),
  partyId: integer("party_id")
    .notNull()
    .references(() => kenyaParties.id),
  fromDate: text("from_date"),
  toDate: text("to_date"),
});

export const kenyaMCAs = sqliteTable("kenya_mcas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  wardId: integer("ward_id")
    .notNull()
    .references(() => kenyaWards.id),
  partyId: integer("party_id")
    .notNull()
    .references(() => kenyaParties.id),
  fromDate: text("from_date"),
  toDate: text("to_date"),
});

export const kenyaCountiesRelations = relations(kenyaCounties, ({ many }) => ({
  constituencies: many(kenyaConstituencies),
  governors: many(kenyaGovernors),
}));

export const kenyaConstituenciesRelations = relations(
  kenyaConstituencies,
  ({ one, many }) => ({
    county: one(kenyaCounties, {
      fields: [kenyaConstituencies.countyId],
      references: [kenyaCounties.id],
    }),
    wards: many(kenyaWards),
    mps: many(kenyaMPs),
  }),
);

export const kenyaWardsRelations = relations(kenyaWards, ({ one, many }) => ({
  constituency: one(kenyaConstituencies, {
    fields: [kenyaWards.constituencyId],
    references: [kenyaConstituencies.id],
  }),
  mcas: many(kenyaMCAs),
}));

export const kenyaPartiesRelations = relations(kenyaParties, ({ many }) => ({
  governors: many(kenyaGovernors),
  mps: many(kenyaMPs),
  mcas: many(kenyaMCAs),
}));

export const kenyaGovernorsRelations = relations(kenyaGovernors, ({ one }) => ({
  county: one(kenyaCounties, {
    fields: [kenyaGovernors.countyId],
    references: [kenyaCounties.id],
  }),
  party: one(kenyaParties, {
    fields: [kenyaGovernors.partyId],
    references: [kenyaParties.id],
  }),
}));

export const kenyaMPsRelations = relations(kenyaMPs, ({ one }) => ({
  constituency: one(kenyaConstituencies, {
    fields: [kenyaMPs.constituencyId],
    references: [kenyaConstituencies.id],
  }),
  party: one(kenyaParties, {
    fields: [kenyaMPs.partyId],
    references: [kenyaParties.id],
  }),
}));

export const kenyaMCAsRelations = relations(kenyaMCAs, ({ one }) => ({
  ward: one(kenyaWards, {
    fields: [kenyaMCAs.wardId],
    references: [kenyaWards.id],
  }),
  party: one(kenyaParties, {
    fields: [kenyaMCAs.partyId],
    references: [kenyaParties.id],
  }),
}));
