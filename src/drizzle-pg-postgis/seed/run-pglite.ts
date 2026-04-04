import { db, pgliteClient } from "../pglite/client.js";
import { runSeed } from "./run.js";

runSeed(db)
  .then(() => pgliteClient.close())
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
