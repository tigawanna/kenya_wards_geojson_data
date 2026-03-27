import { kenyaWards } from "../lib/schema.js";
import { getSubCounty, wards } from "../utils/insert_wards.js";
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

  await db.insert(kenyaWards).values(wardsWithSubCounties);
}
