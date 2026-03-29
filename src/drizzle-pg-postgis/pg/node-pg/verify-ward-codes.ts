import "dotenv/config";

import { asc } from "drizzle-orm";
import { kenyaWards } from "../../lib/schema.js";
import { db } from "./client.js";

interface Gap {
  after: number;
  before: number;
  missing: number[];
}

async function verifyWardCodes() {
  const rows = await db
    .select({ wardCode: kenyaWards.wardCode })
    .from(kenyaWards)
    .orderBy(asc(kenyaWards.wardCode));

  if (rows.length === 0) {
    console.log("No wards found in the database.");
    return;
  }

  const codes = rows.map((r) => parseInt(r.wardCode, 10)).sort((a, b) => a - b);
  const gaps: Gap[] = [];

  for (let i = 1; i < codes.length; i++) {
    const prev = codes[i - 1];
    const curr = codes[i];

    if (curr !== prev + 1) {
      const missing = Array.from(
        { length: curr - prev - 1 },
        (_, k) => prev + 1 + k,
      );
      gaps.push({ after: prev, before: curr, missing });
    }
  }

  const missingCodes = gaps.flatMap((g) => g.missing);

  if (missingCodes.length === 0) {
    console.log("No missing ward codes.");
  } else {
    console.log(missingCodes.join("\n"));
  }
}

verifyWardCodes()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error verifying ward codes:", error);
    process.exit(1);
  });
