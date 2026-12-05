import path from "node:path";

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

/** Every request the Google/Gemini mock answers is appended here (see e2e/mocks/google-gemini.mjs). */
export const MOCK_LOG = path.resolve("e2e/.mock-log.jsonl");
const MOCK_MODULE = path.resolve("e2e/mocks/google-gemini.mjs");

/** Gemini keys the mock understands: GOOD answers, BUSY returns 429, anything else is refused. */
export const GEMINI_KEYS = {
  good: "AIzaE2E-GOOD-0000000000000000000001",
  busy: "AIzaE2E-BUSY-0000000000000000000002",
  bad: "AIzaE2E-NOPE-0000000000000000000003",
} as const;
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
    // Google and Gemini are answered by the test-only mock loaded into the server
    NODE_OPTIONS: `--import ${MOCK_MODULE}`,
    E2E_MOCK_LOG: MOCK_LOG,
    GOOGLE_CLIENT_ID: "e2e-google-client-id",
    GOOGLE_CLIENT_SECRET: "e2e-google-client-secret",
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
  /** Search Console, GA4 and Merchant Center chosen, and a working Gemini key */
  googleProject: "e2e_google_project",
  /** Google connected, nothing chosen, no Gemini key */
  pickProject: "e2e_pick_project",
  /** A Gemini key the mock answers with "busy" */
  busyProject: "e2e_busy_project",
} as const;

/** What the mock serves, for the tests to look for */
export const GOOGLE = { site: "sc-domain:google-site.example", ga4: "424242", ga4Name: "Google Site GA4", merchant: "555000", store: "E2E Store" } as const;
