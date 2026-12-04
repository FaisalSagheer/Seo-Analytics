import { execSync } from "node:child_process";
import { e2eDatabaseUrl } from "./env";

/**
 * Brings the e2e database up to date (migrations only add, never drop) and replaces the suite's
 * own test data. Nothing outside the @e2e.test accounts and the e2e workspaces is touched.
 */
export default function globalSetup() {
  const env = { ...process.env, DATABASE_URL: e2eDatabaseUrl() };
  execSync("npx prisma migrate deploy", { env, stdio: "inherit" });
  execSync("npx tsx --conditions=react-server e2e/seed.ts", { env, stdio: "inherit" });
}
