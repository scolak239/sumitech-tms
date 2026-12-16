import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export function isSyntheticEmail(email: string) {
  return email.length <= 254 && /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.test$/.test(email);
}

export async function writeLocalCode(email: string, purpose: "email-verification" | "forget-password", code: string) {
  if (process.env.NODE_ENV !== "development" || !isSyntheticEmail(email) || !/^\d{8}$/.test(code)) {
    throw new Error("Local authentication delivery is unavailable.");
  }
  const inbox = join(process.cwd(), ".cache", "m033-inbox");
  await mkdir(inbox, { recursive: true, mode: 0o700 });
  await writeFile(join(inbox, randomUUID() + ".json"),
    JSON.stringify({ email, purpose, code, issuedAt: new Date().toISOString() }), { flag: "wx", mode: 0o600 });
}
