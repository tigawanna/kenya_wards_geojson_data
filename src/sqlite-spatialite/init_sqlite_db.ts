import { seedCounties } from "./seed/seed-counties.js";
import { seedConstituencies } from "./seed/seed-constituencies.js";
import { seedWards } from "./seed/seed-wards.js";
import { createPoliticalTables } from "./seed/create-political-tables.js";
import { createAndInsertCountry } from "./country/insert-country.js";
import { createWardUpdatesTable } from "./ward-events/create_ward_updates.js";
import { createWardEventsTable } from "./ward-events/create_kenya_ward_events.js";
import { createTriggers } from "./ward-events/create_ward_event_triggers.js";
import { initDb } from "./lib/client.js";
import { setupLog } from "./lib/setup-log.js";
import type Database from "better-sqlite3";

export async function setupDb(db: Database.Database) {
  try {
    setupLog("\n ============ Creating database =========== \n\n");
    db.exec("PRAGMA foreign_keys = ON;");

    await createAndInsertCountry(db);
    seedCounties(db);
    seedConstituencies(db);
    seedWards(db);
    createPoliticalTables(db);
    await createWardUpdatesTable(db);
    await createWardEventsTable(db);
    await createTriggers(db);

    db.exec("VACUUM;");
    db.exec("ANALYZE;");
    setupLog("Database optimized (VACUUM + ANALYZE)");
  } catch (error) {
    console.error("\nError initializing the database:", error);
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    const { db } = initDb("geo_kenya.db", true);
    try {
      await setupDb(db);
      setupLog("\nDatabase setup complete!");
    } catch (error) {
      console.error("Error in init sqlite table script:", error);
      process.exit(1);
    } finally {
      db.close();
    }
  })();
}
