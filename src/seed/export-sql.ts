import Database from "better-sqlite3";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, "../data/d1-local.db");
const OUTPUT_PATH = resolve(__dirname, "../data/d1-seed.sql");

const SEED_TABLES = [
  "kenya_counties",
  "kenya_constituencies",
  "kenya_wards",
] as const;

function escapeSQL(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
}

function generateInserts(db: Database.Database, table: string): string[] {
  const rows = db
    .prepare(`SELECT * FROM "${table}"`)
    .all() as Record<string, unknown>[];
  if (rows.length === 0) return [];

  const columns = Object.keys(rows[0]!);
  const header = `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(", ")}) VALUES`;

  return rows.map(
    (row) =>
      `${header}\n(${columns.map((col) => escapeSQL(row[col])).join(", ")});`,
  );
}

function main(): void {
  const sqlite = new Database(DB_PATH, { readonly: true });

  const lines: string[] = [
    "-- Kenya administrative boundaries - D1 seed",
    `-- Generated: ${new Date().toISOString()}`,
    "-- Source: https://data.humdata.org/dataset/kenya-elections",
    "",
  ];

  for (const table of SEED_TABLES) {
    const inserts = generateInserts(sqlite, table);
    if (inserts.length > 0) {
      lines.push(`-- ${table}: ${inserts.length} rows`);
      lines.push(...inserts);
      lines.push("");
    }
  }

  sqlite.close();

  const sql = lines.join("\n");
  writeFileSync(OUTPUT_PATH, sql, "utf-8");

  const sizeMB = (Buffer.byteLength(sql) / 1024 / 1024).toFixed(1);
  console.log(`Exported: ${OUTPUT_PATH} (${sizeMB} MB)`);
  console.log("");
  console.log("To apply to remote D1:");
  console.log(
    "  wrangler d1 execute mzalendo --remote --file=d1-seed.sql",
  );
}

main();
