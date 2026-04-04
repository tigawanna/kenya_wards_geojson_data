import type { Database } from "better-sqlite3";
import { setupLog } from "../lib/setup-log.js";

export function createPoliticalTables(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS parties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      abbreviation TEXT,
      active INTEGER NOT NULL DEFAULT 1
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS governors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      county_code INTEGER NOT NULL REFERENCES counties(county_code),
      party_id INTEGER REFERENCES parties(id),
      active INTEGER NOT NULL DEFAULT 1
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS mps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      constituency_code INTEGER NOT NULL REFERENCES constituencies(constituency_code),
      party_id INTEGER REFERENCES parties(id),
      active INTEGER NOT NULL DEFAULT 1
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS mcas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      ward_code TEXT NOT NULL REFERENCES wards(ward_code),
      party_id INTEGER REFERENCES parties(id),
      active INTEGER NOT NULL DEFAULT 1
    );
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_governors_county_code ON governors(county_code);
    CREATE INDEX IF NOT EXISTS idx_governors_party_id ON governors(party_id);
    CREATE INDEX IF NOT EXISTS idx_governors_active ON governors(active);
    CREATE INDEX IF NOT EXISTS idx_mps_constituency_code ON mps(constituency_code);
    CREATE INDEX IF NOT EXISTS idx_mps_party_id ON mps(party_id);
    CREATE INDEX IF NOT EXISTS idx_mps_active ON mps(active);
    CREATE INDEX IF NOT EXISTS idx_mcas_ward_code ON mcas(ward_code);
    CREATE INDEX IF NOT EXISTS idx_mcas_party_id ON mcas(party_id);
    CREATE INDEX IF NOT EXISTS idx_mcas_active ON mcas(active);
  `);

  setupLog("Political tables created (parties, governors, mps, mcas)");
}
