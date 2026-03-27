import { getSubCounty, wards } from "../insert_wards.js";
import { kenyaWards } from "../lib/schema.js";
import { db } from "./client.js";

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

  const fewRecords = wardsWithSubCounties.slice(0, 1);
  console.log("\n ====fewRecords ====", fewRecords, "\n\n ===============");

 await db.insert(kenyaWards).values(fewRecords);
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
