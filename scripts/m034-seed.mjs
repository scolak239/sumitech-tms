import console from "node:console";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { env } from "node:process";
import { openLocalDatabasePool } from "../.cache/m032-db/connection.js";
import { provisionSyntheticCompanies } from "./m034-fixtures.mjs";

if (env.NODE_ENV === "production") throw new Error("Synthetic company provisioning requires local development.");
const pool = openLocalDatabasePool("migration");
try {
  const review = await provisionSyntheticCompanies(pool);
  const path = join(".cache", "m034-review");
  await mkdir(path, { recursive: true, mode: 0o700 });
  const credentials = join(path, randomUUID() + ".json");
  await writeFile(credentials, JSON.stringify(review, null, 2), { flag: "wx", mode: 0o600 });
  console.log("Synthetic company review credentials saved to " + credentials);
} catch {
  throw new Error("Local synthetic company provisioning did not complete.");
} finally {
  await pool.end();
}
