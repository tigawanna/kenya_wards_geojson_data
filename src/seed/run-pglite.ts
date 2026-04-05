import { db, pgliteClient } from "../db/pglite.js";
import { runPgSeed } from "./pg/run.js";

runPgSeed(db)
  .then(() => pgliteClient.close())
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
