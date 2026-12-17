import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";
import { parseEnv } from "node:util";

process.loadEnvFile(".env.m033.local");
const env = { ...process.env };
env.SUMITECH_DB_RUNTIME_URL ??= parseEnv(readFileSync(".env.m032.local", "utf8")).SUMITECH_DB_RUNTIME_URL;
delete env.SUMITECH_DB_MIGRATION_URL;
delete env.SUMITECH_DB_BACKUP_URL;
const preview = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--webpack", "--hostname", "localhost", "--port", "3061"], {
  stdio: "inherit",
  env,
  windowsHide: true,
});
preview.on("error", () => { process.exitCode = 1; });
preview.on("exit", (code) => { process.exitCode = code ?? 1; });
