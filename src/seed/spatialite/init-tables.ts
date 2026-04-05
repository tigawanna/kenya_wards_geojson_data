import type Database from "better-sqlite3";

function addGeometryColumn(
  sqlite: Database.Database,
  table: string,
  srid: number,
  type: string,
): void {
  const existing = sqlite
    .prepare(
      "SELECT count(*) as c FROM geometry_columns WHERE f_table_name = ? AND f_geometry_column = 'geometry'",
    )
    .get(table) as { c: number };

  if (existing.c === 0) {
    sqlite.exec(
      `SELECT AddGeometryColumn('${table}', 'geometry', ${srid}, '${type}', 'XY')`,
    );
    sqlite.exec(`SELECT CreateSpatialIndex('${table}', 'geometry')`);
  }
}

export function initSpatialiteTables(sqlite: Database.Database): void {
  sqlite.exec("SELECT InitSpatialMetaData(1)");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_parties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code INTEGER NOT NULL UNIQUE
    )
  `);

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_counties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code INTEGER NOT NULL UNIQUE
    )
  `);
  addGeometryColumn(sqlite, "kenya_counties", 4326, "MULTIPOLYGON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_constituencies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code INTEGER NOT NULL UNIQUE,
      county_id INTEGER NOT NULL REFERENCES kenya_counties(id)
    )
  `);
  addGeometryColumn(sqlite, "kenya_constituencies", 4326, "MULTIPOLYGON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_wards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ward_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      constituency_id INTEGER NOT NULL REFERENCES kenya_constituencies(id),
      sub_county TEXT
    )
  `);
  addGeometryColumn(sqlite, "kenya_wards", 4326, "MULTIPOLYGON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_governors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      county_id INTEGER NOT NULL REFERENCES kenya_counties(id),
      party_id INTEGER NOT NULL REFERENCES kenya_parties(id),
      from_date TEXT,
      to_date TEXT
    )
  `);

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_mps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      constituency_id INTEGER NOT NULL REFERENCES kenya_constituencies(id),
      party_id INTEGER NOT NULL REFERENCES kenya_parties(id),
      from_date TEXT,
      to_date TEXT
    )
  `);

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS kenya_mcas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      ward_id INTEGER NOT NULL REFERENCES kenya_wards(id),
      party_id INTEGER NOT NULL REFERENCES kenya_parties(id),
      from_date TEXT,
      to_date TEXT
    )
  `);
}
