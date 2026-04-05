import "dotenv/config";
import { db } from "../db/pg.js";
import { runPgSeed } from "./pg/run.js";

runPgSeed(db)
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
