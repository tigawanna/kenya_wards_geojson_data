import { kenyaWards } from "@/drizzle-pg-postgis/lib/schema.js";
import { db } from "../client.js";
import { getTableColumns, sql } from "drizzle-orm";

// db.select()
//   .from(kenyaWards)
//   .then((wards) => {
//     console.log(
//       "\n =========== " + wards.length + " wards ==========",
//       wards.map((ward) => ward.ward),
//       "\n\n ===============",
//     );
//     process.exit(0);
//   })
//   .catch((error) => {
//     console.error("Error listing wards:", error);
//     process.exit(1);
//   });

async function findWardByPoint(latitude: number, longitude: number) {
  const point = sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)`;

  const result = await db
    .select({
      ...getTableColumns(kenyaWards),
    })
    .from(kenyaWards)
    .where(sql`ST_Contains(${kenyaWards.geometry}, ${point})`)
    .limit(1);

  return result[0] || null;
}

findWardByPoint(-1.2921, 36.8219).then((ward) => {
  console.log("\n =========== ward should be Nairobi ==========", ward, "\n\n ===============");
  process.exit(0);
}).catch((error) => {
  console.error("Error finding ward:", error);
  process.exit(1);
});
