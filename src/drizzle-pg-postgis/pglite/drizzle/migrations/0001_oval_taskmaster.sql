CREATE TABLE "kenya_wards" (
	"id" serial PRIMARY KEY NOT NULL,
	"ward_code" varchar(10) NOT NULL,
	"ward" text NOT NULL,
	"county" text NOT NULL,
	"county_code" integer NOT NULL,
	"sub_county" text,
	"constituency" text NOT NULL,
	"constituency_code" integer NOT NULL,
	"geometry" geometry(MultiPolygon, 4326) NOT NULL
);
--> statement-breakpoint
CREATE INDEX "kenya_wards_geometry_gix" ON "kenya_wards" USING gist ("geometry");