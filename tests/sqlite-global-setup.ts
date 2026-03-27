import { initDb, isSpatialiteAvailable } from "../src/sqlite-spatialite/lib/client.js";
import { setupDb } from "../src/sqlite-spatialite/init_sqlite_db.js";
import { TEST_DB_PATH } from "./constants.js";

export default async function sqliteGlobalSetup() {
  if (!isSpatialiteAvailable()) {
    return;
  }
  const { db } = initDb(TEST_DB_PATH, true);
  try {
    await setupDb(db);
  } finally {
    db.close();
  }
}
