import Database from "better-sqlite3";
import { initDb } from "../lib/client.js";
import { setupLog } from "../lib/setup-log.js";

const UUID_SQL = `lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))`;

function wardJson(prefix: "NEW" | "OLD"): string {
  return `json_object(
    'id', ${prefix}.id,
    'ward_code', ${prefix}.ward_code,
    'ward_name', ${prefix}.ward_name,
    'constituency_code', ${prefix}.constituency_code,
    'county_code', ${prefix}.county_code,
    'minx', ${prefix}.minx,
    'miny', ${prefix}.miny,
    'maxx', ${prefix}.maxx,
    'maxy', ${prefix}.maxy,
    'geom', AsGeoJSON(${prefix}.geom)
  )`;
}

export async function createTriggers(db: Database.Database) {
  setupLog("Creating triggers for wards table...");

  try {
    db.pragma("foreign_keys = ON");

    db.prepare(`
      CREATE TRIGGER IF NOT EXISTS ward_insert_trigger
      AFTER INSERT ON wards
      FOR EACH ROW
      BEGIN
        INSERT INTO ward_events (
          id, trigger_by, event_type, ward_id, ward_code, old_data, new_data,
          timestamp, sync_status, sync_attempts
        ) VALUES (
          ${UUID_SQL}, 'TRIGGER', 'INSERT', NEW.id, NEW.ward_code,
          NULL, ${wardJson("NEW")}, CURRENT_TIMESTAMP, 'PENDING', 0
        );
      END;
    `).run();

    db.prepare(`
      CREATE TRIGGER IF NOT EXISTS ward_update_trigger
      AFTER UPDATE ON wards
      FOR EACH ROW
      BEGIN
        INSERT INTO ward_events (
          id, trigger_by, event_type, ward_id, ward_code, old_data, new_data,
          timestamp, sync_status, sync_attempts
        ) VALUES (
          ${UUID_SQL}, 'TRIGGER', 'UPDATE', NEW.id, NEW.ward_code,
          ${wardJson("OLD")}, ${wardJson("NEW")}, CURRENT_TIMESTAMP, 'PENDING', 0
        );
      END;
    `).run();

    db.prepare(`
      CREATE TRIGGER IF NOT EXISTS ward_delete_trigger
      AFTER DELETE ON wards
      FOR EACH ROW
      BEGIN
        INSERT INTO ward_events (
          id, trigger_by, event_type, ward_id, ward_code, old_data, new_data,
          timestamp, sync_status, sync_attempts
        ) VALUES (
          ${UUID_SQL}, 'TRIGGER', 'DELETE', OLD.id, OLD.ward_code,
          ${wardJson("OLD")}, NULL, CURRENT_TIMESTAMP, 'PENDING', 0
        );
      END;
    `).run();

    setupLog("All ward triggers created");

    const triggers = db
      .prepare("SELECT name FROM sqlite_master WHERE type='trigger' AND name LIKE '%ward%'")
      .all();

    triggers.forEach((trigger: Record<string, string>) => {
      setupLog(`  - ${trigger.name}`);
    });
  } catch (error) {
    console.error("Error creating triggers:", error);
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    const { db } = initDb();
    try {
      await createTriggers(db);
    } catch (error) {
      console.error("Error in createTriggers script:", error);
      process.exit(1);
    } finally {
      db.close();
    }
  })();
}
