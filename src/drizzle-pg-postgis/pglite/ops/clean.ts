import { kenyaWards } from "../../lib/schema.js";
import { db } from "../client.js";



db.delete(kenyaWards).execute().then(() => {
  console.log("Wards deleted successfully");
  process.exit(0);
}).catch((error) => {
  console.error("Error deleting wards:", error);
  process.exit(1);
});
