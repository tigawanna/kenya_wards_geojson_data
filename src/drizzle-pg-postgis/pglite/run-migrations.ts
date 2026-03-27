import "dotenv/config";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const pgliteUrl = process.env.PGLITE_DATA_URL;
if (!pgliteUrl) {
  throw new Error("PGLITE_DATA_URL is not set");
}
const dataDir = pgliteUrl.startsWith("file:") ? pgliteUrl.slice(5) : pgliteUrl;

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsFolder = join(__dirname, "drizzle", "migrations");

const client = new PGlite({
  dataDir,
  extensions: { postgis },
});
await client.waitReady;
const db = drizzle({ client });
await migrate(db, { migrationsFolder });
await client.close();
