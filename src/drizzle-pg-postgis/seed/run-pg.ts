import "dotenv/config";
import { db } from "../pg/node-pg/client.js";
import { runSeed } from "./run.js";

runSeed(db)
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
