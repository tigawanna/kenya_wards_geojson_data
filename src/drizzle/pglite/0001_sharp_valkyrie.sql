CREATE TABLE "kenya_constituencies" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"code" integer NOT NULL,
	"county_id" integer NOT NULL,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL,
	CONSTRAINT "kenya_constituencies_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "kenya_counties" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"code" integer NOT NULL,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL,
	CONSTRAINT "kenya_counties_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "kenya_governors" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"county_id" integer NOT NULL,
	"party_id" integer NOT NULL,
	"from_date" date,
	"to_date" date
);
--> statement-breakpoint
CREATE TABLE "kenya_mcas" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"ward_id" integer NOT NULL,
	"party_id" integer NOT NULL,
	"from_date" date,
	"to_date" date
);
--> statement-breakpoint
CREATE TABLE "kenya_mps" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"constituency_id" integer NOT NULL,
	"party_id" integer NOT NULL,
	"from_date" date,
	"to_date" date
);
--> statement-breakpoint
CREATE TABLE "kenya_parties" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"code" integer NOT NULL,
	CONSTRAINT "kenya_parties_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "kenya_wards" (
	"id" serial PRIMARY KEY NOT NULL,
	"ward_code" varchar(10) NOT NULL,
	"name" text NOT NULL,
	"constituency_id" integer NOT NULL,
	"sub_county" text,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "kenya_constituencies" ADD CONSTRAINT "kenya_constituencies_county_id_kenya_counties_id_fk" FOREIGN KEY ("county_id") REFERENCES "public"."kenya_counties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_governors" ADD CONSTRAINT "kenya_governors_county_id_kenya_counties_id_fk" FOREIGN KEY ("county_id") REFERENCES "public"."kenya_counties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_governors" ADD CONSTRAINT "kenya_governors_party_id_kenya_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."kenya_parties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_mcas" ADD CONSTRAINT "kenya_mcas_ward_id_kenya_wards_id_fk" FOREIGN KEY ("ward_id") REFERENCES "public"."kenya_wards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_mcas" ADD CONSTRAINT "kenya_mcas_party_id_kenya_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."kenya_parties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_mps" ADD CONSTRAINT "kenya_mps_constituency_id_kenya_constituencies_id_fk" FOREIGN KEY ("constituency_id") REFERENCES "public"."kenya_constituencies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_mps" ADD CONSTRAINT "kenya_mps_party_id_kenya_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."kenya_parties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kenya_wards" ADD CONSTRAINT "kenya_wards_constituency_id_kenya_constituencies_id_fk" FOREIGN KEY ("constituency_id") REFERENCES "public"."kenya_constituencies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "kenya_constituencies_code_idx" ON "kenya_constituencies" USING btree ("code");--> statement-breakpoint
CREATE INDEX "kenya_constituencies_county_id_idx" ON "kenya_constituencies" USING btree ("county_id");--> statement-breakpoint
CREATE INDEX "kenya_constituencies_geometry_gix" ON "kenya_constituencies" USING gist ("geometry");--> statement-breakpoint
CREATE UNIQUE INDEX "kenya_counties_code_idx" ON "kenya_counties" USING btree ("code");--> statement-breakpoint
CREATE INDEX "kenya_counties_geometry_gix" ON "kenya_counties" USING gist ("geometry");--> statement-breakpoint
CREATE INDEX "kenya_governors_county_id_idx" ON "kenya_governors" USING btree ("county_id");--> statement-breakpoint
CREATE INDEX "kenya_governors_party_id_idx" ON "kenya_governors" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "kenya_mcas_ward_id_idx" ON "kenya_mcas" USING btree ("ward_id");--> statement-breakpoint
CREATE INDEX "kenya_mcas_party_id_idx" ON "kenya_mcas" USING btree ("party_id");--> statement-breakpoint
CREATE INDEX "kenya_mps_constituency_id_idx" ON "kenya_mps" USING btree ("constituency_id");--> statement-breakpoint
CREATE INDEX "kenya_mps_party_id_idx" ON "kenya_mps" USING btree ("party_id");--> statement-breakpoint
CREATE UNIQUE INDEX "kenya_parties_code_idx" ON "kenya_parties" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "kenya_wards_ward_code_idx" ON "kenya_wards" USING btree ("ward_code");--> statement-breakpoint
CREATE INDEX "kenya_wards_constituency_id_idx" ON "kenya_wards" USING btree ("constituency_id");--> statement-breakpoint
CREATE INDEX "kenya_wards_geometry_gix" ON "kenya_wards" USING gist ("geometry");