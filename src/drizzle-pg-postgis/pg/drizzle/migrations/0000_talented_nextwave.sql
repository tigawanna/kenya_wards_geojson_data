CREATE TABLE "constituencies" (
	"id" serial PRIMARY KEY NOT NULL,
	"constituency_code" integer NOT NULL,
	"constituency_name" text NOT NULL,
	"county_code" integer NOT NULL,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL,
	CONSTRAINT "constituencies_constituency_code_unique" UNIQUE("constituency_code")
);
--> statement-breakpoint
CREATE TABLE "counties" (
	"id" serial PRIMARY KEY NOT NULL,
	"county_code" integer NOT NULL,
	"county_name" text NOT NULL,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL,
	CONSTRAINT "counties_county_code_unique" UNIQUE("county_code")
);
--> statement-breakpoint
CREATE TABLE "governors" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"county_code" integer NOT NULL,
	"party_id" integer,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mcas" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"ward_code" varchar(10) NOT NULL,
	"party_id" integer,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mps" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"constituency_code" integer NOT NULL,
	"party_id" integer,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parties" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"abbreviation" varchar(20),
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "parties_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "wards" (
	"id" serial PRIMARY KEY NOT NULL,
	"ward_code" varchar(10) NOT NULL,
	"ward_name" text NOT NULL,
	"constituency_code" integer NOT NULL,
	"county_code" integer NOT NULL,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL,
	CONSTRAINT "wards_ward_code_unique" UNIQUE("ward_code")
);
--> statement-breakpoint
ALTER TABLE "constituencies" ADD CONSTRAINT "constituencies_county_code_counties_county_code_fk" FOREIGN KEY ("county_code") REFERENCES "public"."counties"("county_code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "governors" ADD CONSTRAINT "governors_county_code_counties_county_code_fk" FOREIGN KEY ("county_code") REFERENCES "public"."counties"("county_code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "governors" ADD CONSTRAINT "governors_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcas" ADD CONSTRAINT "mcas_ward_code_wards_ward_code_fk" FOREIGN KEY ("ward_code") REFERENCES "public"."wards"("ward_code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcas" ADD CONSTRAINT "mcas_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mps" ADD CONSTRAINT "mps_constituency_code_constituencies_constituency_code_fk" FOREIGN KEY ("constituency_code") REFERENCES "public"."constituencies"("constituency_code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mps" ADD CONSTRAINT "mps_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wards" ADD CONSTRAINT "wards_constituency_code_constituencies_constituency_code_fk" FOREIGN KEY ("constituency_code") REFERENCES "public"."constituencies"("constituency_code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wards" ADD CONSTRAINT "wards_county_code_counties_county_code_fk" FOREIGN KEY ("county_code") REFERENCES "public"."counties"("county_code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "constituencies_geometry_gix" ON "constituencies" USING gist ("geometry");--> statement-breakpoint
CREATE UNIQUE INDEX "constituencies_code_idx" ON "constituencies" USING btree ("constituency_code");--> statement-breakpoint
CREATE INDEX "constituencies_county_code_idx" ON "constituencies" USING btree ("county_code");--> statement-breakpoint
CREATE INDEX "counties_geometry_gix" ON "counties" USING gist ("geometry");--> statement-breakpoint
CREATE UNIQUE INDEX "counties_code_idx" ON "counties" USING btree ("county_code");--> statement-breakpoint
CREATE INDEX "governors_county_code_idx" ON "governors" USING btree ("county_code");--> statement-breakpoint
CREATE INDEX "governors_party_id_idx" ON "governors" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "governors_active_idx" ON "governors" USING btree ("active");--> statement-breakpoint
CREATE INDEX "mcas_ward_code_idx" ON "mcas" USING btree ("ward_code");--> statement-breakpoint
CREATE INDEX "mcas_party_id_idx" ON "mcas" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "mcas_active_idx" ON "mcas" USING btree ("active");--> statement-breakpoint
CREATE INDEX "mps_constituency_code_idx" ON "mps" USING btree ("constituency_code");--> statement-breakpoint
CREATE INDEX "mps_party_id_idx" ON "mps" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "mps_active_idx" ON "mps" USING btree ("active");--> statement-breakpoint
CREATE UNIQUE INDEX "parties_name_idx" ON "parties" USING btree ("name");--> statement-breakpoint
CREATE INDEX "wards_geometry_gix" ON "wards" USING gist ("geometry");--> statement-breakpoint
CREATE UNIQUE INDEX "wards_code_idx" ON "wards" USING btree ("ward_code");--> statement-breakpoint
CREATE INDEX "wards_constituency_code_idx" ON "wards" USING btree ("constituency_code");--> statement-breakpoint
CREATE INDEX "wards_county_code_idx" ON "wards" USING btree ("county_code");