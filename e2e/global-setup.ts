import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { MOCK_LOG, e2eDatabaseUrl, serverEnv } from "./env";

/**
 * Brings the e2e database up to date (migrations only add, never drop) and replaces the suite's
 * own test data. Nothing outside the @e2e.test accounts and the e2e workspaces is touched.
 */
export default function globalSetup() {
  const env = { ...process.env, DATABASE_URL: e2eDatabaseUrl() };
  execSync("npx prisma migrate deploy", { env, stdio: "inherit" });
  // The seed encrypts Google tokens and Gemini keys, so it needs the server's settings (same encryption key)
  // (without the mock: the seed makes no requests)
  const seedEnv: Record<string, string> = { ...serverEnv() };
  delete seedEnv.NODE_OPTIONS;
  execSync("npx tsx --conditions=react-server e2e/seed.ts", { env: { ...process.env, ...seedEnv }, stdio: "inherit" });
  writeFileSync(MOCK_LOG, "");
}
