import { kenyaWards } from "@/drizzle-pg-postgis/lib/schema.js";
import { db } from "../client.js";





const wards = await db.select().from(kenyaWards);

console.log("\n ===========wards ==========", wards, "\n\n ===============");

