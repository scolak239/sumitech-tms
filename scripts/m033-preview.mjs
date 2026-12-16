import { spawn } from "node:child_process";
import process from "node:process";

process.loadEnvFile(".env.m033.local");
const preview = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--webpack", "--hostname", "localhost", "--port", "3061"], {
  stdio: "inherit",
  env: process.env,
  windowsHide: true,
});
preview.on("error", () => { process.exitCode = 1; });
preview.on("exit", (code) => { process.exitCode = code ?? 1; });
