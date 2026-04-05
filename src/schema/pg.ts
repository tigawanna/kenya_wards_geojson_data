import {
  pgTable,
  serial,
  integer,
  text,
  varchar,
  date,
  index,
  uniqueIndex,
  customType,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

const multiPolygon = customType<{ data: string }>({
  dataType() {
    return "geometry(MultiPolygon, 4326)";
  },
});

export const kenyaCounties = pgTable(
  "kenya_counties",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    code: integer("code").notNull().unique(),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_counties_code_idx").on(t.code),
    index("kenya_counties_geometry_gix").using("gist", t.geometry),
  ],
);

export const kenyaConstituencies = pgTable(
  "kenya_constituencies",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    code: integer("code").notNull().unique(),
    countyId: integer("county_id")
      .notNull()
      .references(() => kenyaCounties.id),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_constituencies_code_idx").on(t.code),
    index("kenya_constituencies_county_id_idx").on(t.countyId),
    index("kenya_constituencies_geometry_gix").using("gist", t.geometry),
  ],
);

export const kenyaWards = pgTable(
  "kenya_wards",
  {
    id: serial("id").primaryKey(),
    wardCode: varchar("ward_code", { length: 10 }).notNull(),
    name: text("name").notNull(),
    constituencyId: integer("constituency_id")
      .notNull()
      .references(() => kenyaConstituencies.id),
    subCounty: text("sub_county"),
    geometry: multiPolygon("geometry").notNull(),
  },
  (t) => [
    uniqueIndex("kenya_wards_ward_code_idx").on(t.wardCode),
    index("kenya_wards_constituency_id_idx").on(t.constituencyId),
    index("kenya_wards_geometry_gix").using("gist", t.geometry),
  ],
);

export const kenyaParties = pgTable(
  "kenya_parties",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    code: integer("code").notNull().unique(),
  },
  (t) => [uniqueIndex("kenya_parties_code_idx").on(t.code)],
);

export const kenyaGovernors = pgTable(
  "kenya_governors",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    countyId: integer("county_id")
      .notNull()
      .references(() => kenyaCounties.id),
    partyId: integer("party_id")
      .notNull()
      .references(() => kenyaParties.id),
    fromDate: date("from_date"),
    toDate: date("to_date"),
  },
  (t) => [
    index("kenya_governors_county_id_idx").on(t.countyId),
    index("kenya_governors_party_id_idx").on(t.partyId),
  ],
);

export const kenyaMPs = pgTable(
  "kenya_mps",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    constituencyId: integer("constituency_id")
      .notNull()
      .references(() => kenyaConstituencies.id),
    partyId: integer("party_id")
      .notNull()
      .references(() => kenyaParties.id),
    fromDate: date("from_date"),
    toDate: date("to_date"),
  },
  (t) => [
    index("kenya_mps_constituency_id_idx").on(t.constituencyId),
    index("kenya_mps_party_id_idx").on(t.partyId),
  ],
);

export const kenyaMCAs = pgTable(
  "kenya_mcas",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    wardId: integer("ward_id")
      .notNull()
      .references(() => kenyaWards.id),
    partyId: integer("party_id")
      .notNull()
      .references(() => kenyaParties.id),
    fromDate: date("from_date"),
    toDate: date("to_date"),
  },
  (t) => [
    index("kenya_mcas_ward_id_idx").on(t.wardId),
    index("kenya_mcas_party_id_idx").on(t.partyId),
  ],
);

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
