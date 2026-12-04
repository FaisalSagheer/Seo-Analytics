/**
 * Settings for the server the e2e suite starts. Everything here is a throwaway test value:
 * the suite runs against its own database, with its own secrets, never a real one.
 */
export const PORT = Number(process.env.E2E_PORT ?? 3100);
export const BASE_URL = `http://localhost:${PORT}`;

/** The e2e database. It's wiped and re-seeded at the start of every run, so it must be a dedicated one. */
export function e2eDatabaseUrl() {
  const url = process.env.E2E_DATABASE_URL;
  if (!url) throw new Error("Set E2E_DATABASE_URL to a dedicated, empty test database (it is reset on every run), e.g. mysql://user:pass@127.0.0.1:3306/seo_engine_e2e");
  if (!/e2e|test/i.test(new URL(url).pathname)) throw new Error("E2E_DATABASE_URL's database name must contain 'e2e' or 'test', as a guard against wiping a real database.");
  return url;
}

export const WEBHOOK_SECRET = "e2e-webhook-secret";
export const VARIANT_PRO = "9001";
export const VARIANT_AGENCY = "9002";

export function serverEnv(): Record<string, string> {
  return {
    DATABASE_URL: e2eDatabaseUrl(),
    AUTH_SECRET: "e2e-auth-secret-0123456789abcdef0123456789",
    APP_URL: BASE_URL,
    APP_ENCRYPTION_KEY: "0".repeat(64),
    ALLOW_SIGNUP: "true",
    DEMO_MODE: "false",
    LEMONSQUEEZY_API_KEY: "e2e-not-a-real-key",
    LEMONSQUEEZY_STORE_ID: "1",
    LEMONSQUEEZY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    LEMONSQUEEZY_VARIANT_PRO: VARIANT_PRO,
    LEMONSQUEEZY_VARIANT_AGENCY: VARIANT_AGENCY,
    // Read the caller's address from X-Forwarded-For, so tests that create accounts can each use their
    // own and the sign-up rate limit (10 an hour per address) never trips across runs
    TRUSTED_PROXY_HOPS: "1",
  };
}

/** The accounts and projects the seed creates (see e2e/seed.ts). */
export const USERS = {
  agency: { email: "agency-admin@e2e.test", password: "e2e-password-agency", state: "e2e/.auth/agency.json" },
  free: { email: "free-admin@e2e.test", password: "e2e-password-free", state: "e2e/.auth/free.json" },
  billing: { email: "billing-admin@e2e.test", password: "e2e-password-billing", state: "e2e/.auth/billing.json" },
} as const;

export const IDS = {
  freeWorkspace: "ws_e2e_free",
  billingWorkspace: "ws_e2e_billing",
  agencyProject: "e2e_agency_project",
  freeProject: "e2e_free_project",
} as const;
