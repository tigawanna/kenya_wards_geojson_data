
import { getSubCounty, wards } from "@/drizzle-pg-postgis/utils/insert_wards.js";
import { db } from "./client.js";
import { kenyaWards } from "@/drizzle-pg-postgis/lib/schema.js";

export async function insertWards() {
  const wardsWithSubCounties = wards.map((ward) => {
    const subCounty = getSubCounty(ward.ward);
    const { coodinates, ...excWard } = ward;

    const geometry = {
      type: "MultiPolygon",
      coordinates: coodinates,
    };

    return {
      ...excWard,
      id: parseInt(ward.id, 10),
      countyCode: ward.countyCode ? ward.countyCode : -1,
      constituencyCode: ward.constituencyCode ? ward.constituencyCode : -1,
      subCounty: subCounty || "Unknown",
      geometry: JSON.stringify(geometry),
    };
  });

  await db
    .insert(kenyaWards)
    .values(wardsWithSubCounties)
    .onConflictDoNothing({ target: kenyaWards.wardCode });
}

insertWards()
  .then(() => {
    console.log("Wards inserted successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error inserting wards:", error);
    process.exit(1);
  });
