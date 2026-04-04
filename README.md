# Kenya Geospatial Data

Kenya administrative boundary data (counties, constituencies, wards) with PostGIS and SpatiaLite support via Drizzle ORM.

**Data source:** [Kenya Elections — Humanitarian Data Exchange](https://data.humdata.org/dataset/kenya-elections)

Source shapefiles are not committed to the repo. A download script fetches them on demand from humdata.org.

## Data overview

| Level          | Records | Geometry       |
|----------------|---------|----------------|
| Counties       | 47      | MultiPolygon   |
| Constituencies | 290     | MultiPolygon   |
| Wards          | 1,439   | Polygon / MultiPolygon |

All geometries use **EPSG:4326** (WGS 84).

## Schema

Three normalized boundary tables with FK relationships, plus representative tables:

```
counties (47)
├── constituencies (290)     FK → counties.county_code
│   └── wards (1,439)       FK → constituencies.constituency_code, counties.county_code
├── governors               FK → counties.county_code
├── mps                     FK → constituencies.constituency_code
└── mcas                    FK → wards.ward_code
```

## Prerequisites

- **Node.js** >= 18
- **pnpm** (see `packageManager` in package.json)
- **PostgreSQL** with PostGIS extension (for PG target)
- **libspatialite** (for SQLite target) — `mod_spatialite` must be loadable

```bash
pnpm install
```

## Environment

Create a `.env` file:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/mzalendo
PGLITE_DATA_URL=./src/data/.pglite
```

## Quick start

### 1. Download source shapefiles

Fetches county, constituency, and ward boundary shapefiles from [humdata.org](https://data.humdata.org/dataset/kenya-elections) and unzips them into `src/data/source/`:

```bash
pnpm download-source
```

### 2. Extract clean data

Reads the downloaded shapefiles and outputs clean JSON and GeoJSON to `src/data/counties/`, `src/data/constituencies/`, and `src/data/wards/`:

```bash
pnpm extract-data
```

### 3. Choose a database target

---

### PostgreSQL (remote/local)

Requires a running Postgres instance with PostGIS.

```bash
# Create the database and enable PostGIS
psql -U postgres -c "CREATE DATABASE mzalendo;"
psql -U postgres -d mzalendo -c "CREATE EXTENSION IF NOT EXISTS postgis;"

# Push the schema (creates tables directly)
pnpm pg:push

# Seed counties, constituencies, and wards
pnpm pg:seed
```

To use migrations instead of push:

```bash
pnpm pg:generate    # Generate migration SQL from schema diff
# Review the generated SQL in src/drizzle-pg-postgis/pg/drizzle/migrations/
# Then apply with your preferred migration tool or drizzle-kit migrate
```

Open Drizzle Studio to browse data:

```bash
pnpm pg:studio
```

---

### PGlite (embedded, no server)

Uses an in-process WASM Postgres via `@electric-sql/pglite`. Data stored in `src/data/.pglite/`.

```bash
# First time: generate the PostGIS extension migration
pnpm pglite:generate:custom
# Edit the generated file to contain: CREATE EXTENSION IF NOT EXISTS postgis;

# Generate the schema migration
pnpm pglite:generate

# Run all migrations (loads PostGIS + creates tables)
pnpm pglite:migrate

# Seed
pnpm pglite:seed
```

Open Drizzle Studio:

```bash
pnpm pglite:studio
```

---

### Cloudflare D1 (local SQLite)

Uses `better-sqlite3` to seed a local D1-compatible SQLite database at `src/data/d1-local.db`. Schema managed via Drizzle migrations.

```bash
# Generate migrations (if schema changed)
pnpm d1:generate

# Seed the local D1 database
pnpm d1:seed
```

---

### SQLite / SpatiaLite

Uses `better-sqlite3` with the SpatiaLite extension. Creates `src/data/geo_kenya.db`.

```bash
# If better-sqlite3 needs rebuilding for your platform:
pnpm sqlite:rebuild

# Init: creates tables, spatial indexes, seeds all data, sets up triggers
pnpm sqlite:init
```

Set `SPATIALITE_PATH` if `mod_spatialite` isn't on the default library path.

## Project structure

```
src/
├── data/
│   ├── download-source.ts       # Downloads shapefiles from humdata.org (not committed)
│   ├── source/                  # Downloaded shapefiles (gitignored)
│   │   ├── counties/            # .shp .dbf .shx .prj
│   │   ├── constituencies/      # .shp .dbf .shx .prj
│   │   └── wards/               # ward.formatted.shp .dbf .shx .prj
│   ├── extract/                 # Extraction script + types
│   ├── counties/                # Extracted counties.json + counties.geojson
│   ├── constituencies/          # Extracted constituencies.json + constituencies.geojson
│   └── wards/                   # Extracted wards.json + wards.geojson
│
├── d1/
│   ├── schema/                  # Drizzle SQLite schema (D1-compatible)
│   ├── drizzle/migrations/      # D1 migration SQL
│   └── seed/                    # D1 seed scripts (local + remote runners)
│
├── drizzle-pg-postgis/
│   ├── lib/
│   │   ├── schema.ts            # Drizzle PG schema (all tables + relations)
│   │   └── postgis-types.ts     # Custom PostGIS geometry types
│   ├── seed/                    # Seed scripts (shared logic, PG + PGlite runners)
│   ├── pglite/                  # PGlite client + migration runner
│   └── pg/                      # Node-postgres + Neon clients
│
└── sqlite-spatialite/
    ├── lib/
    │   ├── client.ts            # SpatiaLite DB init
    │   └── drizzle/
    │       ├── schema.ts        # Drizzle SQLite schema (mirrors PG)
    │       └── custom-spatialite-types.ts
    ├── seed/                    # SQLite seed scripts (raw SQL + GeomFromGeoJSON)
    ├── country/                 # Kenya border polygon
    └── ward-events/             # Event sourcing tables + triggers
```

## Scripts reference

| Script                    | Description                                          |
|---------------------------|------------------------------------------------------|
| `pnpm download-source`    | Download shapefiles from humdata.org                 |
| `pnpm extract-data`       | Convert shapefiles to clean JSON + GeoJSON           |
| `pnpm d1:generate`        | Generate D1 migration SQL                            |
| `pnpm d1:seed`            | Seed local D1 SQLite database                        |
| `pnpm pg:push`            | Push schema to PostgreSQL (no migration files)       |
| `pnpm pg:generate`        | Generate PG migration SQL                            |
| `pnpm pg:seed`            | Seed PostgreSQL with all boundary data               |
| `pnpm pg:studio`          | Open Drizzle Studio for PostgreSQL                   |
| `pnpm pglite:generate`    | Generate PGlite migration SQL                        |
| `pnpm pglite:migrate`     | Run PGlite migrations                                |
| `pnpm pglite:seed`        | Seed PGlite with all boundary data                   |
| `pnpm pglite:studio`      | Open Drizzle Studio for PGlite                       |
| `pnpm sqlite:init`        | Create + seed SQLite/SpatiaLite database             |
| `pnpm sqlite:rebuild`     | Rebuild better-sqlite3 native module                 |
| `pnpm test`               | Run tests in watch mode                              |
| `pnpm test:run`           | Run tests once                                       |
| `pnpm test:coverage`      | Run tests with coverage                              |

## Spatial queries

Both PostGIS and SpatiaLite support the same spatial operations:

```sql
-- Find which ward contains a point
SELECT * FROM wards
WHERE ST_Contains(geometry, ST_SetSRID(ST_MakePoint(36.8219, -1.2921), 4326));

-- Find wards within 5km of a point
SELECT *, ST_Distance(geometry, ST_SetSRID(ST_MakePoint(36.8219, -1.2921), 4326)) AS dist
FROM wards
WHERE ST_DWithin(geometry, ST_SetSRID(ST_MakePoint(36.8219, -1.2921), 4326), 0.045)
ORDER BY dist;

-- Get a county with all its constituencies
SELECT c.county_name, con.constituency_code, con.constituency_name
FROM counties c
JOIN constituencies con ON con.county_code = c.county_code
WHERE c.county_name = 'KIAMBU'
ORDER BY con.constituency_code;
```

## Drizzle relational queries

```typescript
import { db } from "./drizzle-pg-postgis/pg/node-pg/client.js";
import { counties } from "./drizzle-pg-postgis/lib/schema.js";
import { eq } from "drizzle-orm";

const result = await db.query.counties.findFirst({
  where: eq(counties.countyName, "NAIROBI"),
  columns: { countyCode: true, countyName: true },
  with: {
    constituencies: {
      columns: { constituencyCode: true, constituencyName: true },
      with: {
        wards: {
          columns: { wardCode: true, wardName: true },
        },
      },
    },
  },
});
```

## PostGIS custom types

Drizzle ORM has a [known bug](https://github.com/drizzle-team/drizzle-orm/issues/3040) where `geometry()` generates incorrect column types. This project uses `customType` to emit the correct DDL:

```typescript
const multiPolygon = customType<{ data: string }>({
  dataType() {
    return "geometry(MultiPolygon, 4326)";
  },
});
```

Geometry values are inserted as GeoJSON strings — PostGIS and SpatiaLite both accept `JSON.stringify({ type: "MultiPolygon", coordinates: [...] })` directly.
