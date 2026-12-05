/**
 * TEST-ONLY. Loaded into the e2e test server with NODE_OPTIONS=--import (see e2e/env.ts), never in
 * the app itself. It wraps fetch and answers Google (OAuth, Search Console, GA4, Merchant API) and
 * Gemini with fixed data, so the e2e suite runs without real accounts or keys. Requests to any other
 * host go through untouched. Each answered request is appended to E2E_MOCK_LOG (JSON lines) so tests
 * can check what the app sent.
 */
import { appendFileSync } from "node:fs";

const realFetch = globalThis.fetch;
const MERCHANT = "555000";
const MOCKED_HOSTS = /^https:\/\/([a-z0-9-]+\.)*googleapis\.com\//;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const notHandled = (method, url) => json({ error: { code: 404, message: `e2e mock: not handled ${method} ${url}` } }, 404);

/** Every day from start to end (inclusive), as YYYY-MM-DD. */
function days(start, end) {
  const out = [];
  for (let d = new Date(`${start}T00:00:00Z`); d <= new Date(`${end}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out.slice(0, 500);
}

// ---- Merchant Center state: two products from a file feed, plus whatever data sources the app creates
const product = (offerId, title) => ({
  name: `accounts/${MERCHANT}/products/en~US~${offerId}`,
  dataSource: `accounts/${MERCHANT}/dataSources/100`,
  offerId,
  contentLanguage: "en",
  feedLabel: "US",
  productAttributes: {
    title,
    link: `https://google-site.example/p/${offerId.toLowerCase()}`,
    imageLink: `https://google-site.example/img/${offerId.toLowerCase()}.jpg`,
    availability: "IN_STOCK",
    condition: "NEW",
    brand: "E2E Furniture",
    price: { amountMicros: "129000000", currencyCode: "USD" },
  },
  productStatus: { destinationStatuses: [{ reportingContext: "SHOPPING_ADS", approvedCountries: ["US"] }], itemLevelIssues: [] },
});
const PRODUCTS = [product("CHAIR-1", "E2E Oak Chair"), product("TABLE-1", "E2E Pine Table")];
const dataSources = [
  {
    name: `accounts/${MERCHANT}/dataSources/100`,
    dataSourceId: "100",
    displayName: "Main feed",
    input: "FILE",
    primaryProductDataSource: { contentLanguage: "en", feedLabel: "US", defaultRule: { takeFromDataSources: [{ self: true }] } },
  },
];

function merchant(method, path, body) {
  if (method === "GET" && /^\/accounts\/v1\/accounts$/.test(path)) return json({ accounts: [{ name: `accounts/${MERCHANT}`, accountId: MERCHANT, accountName: "E2E Store" }] });
  if (/\/reports\/v1\/accounts\/\d+\/reports:search$/.test(path)) return json({ results: [] });
  if (method === "GET" && /\/accounts\/v1\/accounts\/\d+\/issues$/.test(path)) return json({ accountIssues: [] });
  if (method === "GET" && /\/products\/v1\/accounts\/\d+\/products$/.test(path)) return json({ products: PRODUCTS });
  const one = path.match(/^\/products\/v1\/(accounts\/\d+\/products\/.+)$/);
  if (method === "GET" && one) {
    const p = PRODUCTS.find((x) => x.name === decodeURIComponent(one[1]));
    return p ? json(p) : json({ error: { code: 404, message: "Product not found" } }, 404);
  }
  if (/\/products\/v1\/accounts\/\d+\/productInputs(:insert|\/.+)$/.test(path)) return json({ ...(body ?? {}), name: path.replace("/products/v1/", "") });
  if (/^\/datasources\/v1\/accounts\/\d+\/dataSources$/.test(path)) {
    if (method === "GET") return json({ dataSources });
    const created = { ...body, input: "API", name: `accounts/${MERCHANT}/dataSources/${200 + dataSources.length}`, dataSourceId: String(200 + dataSources.length) };
    dataSources.push(created);
    return json(created);
  }
  const ds = path.match(/^\/datasources\/v1\/(accounts\/\d+\/dataSources\/\d+)$/);
  if (ds) {
    const found = dataSources.find((d) => d.name === ds[1]);
    if (!found) return json({ error: { code: 404, message: "Data source not found" } }, 404);
    if (method === "PATCH") Object.assign(found, body);
    return json(found);
  }
  return null;
}

// ---- Search Console and GA4
function searchConsole(method, path, body) {
  if (method === "GET" && path === "/webmasters/v3/sites") return json({ siteEntry: [{ siteUrl: "sc-domain:google-site.example", permissionLevel: "siteOwner" }] });
  if (/\/searchAnalytics\/query$/.test(path)) {
    const dims = body?.dimensions ?? [];
    if (dims.length === 1 && dims[0] === "date") return json({ rows: days(body.startDate, body.endDate).map((d) => ({ keys: [d], clicks: 12, impressions: 300, ctr: 0.04, position: 8.5 })) });
    if (dims.length === 1 && dims[0] === "query")
      return json({ rows: ["oak chair", "pine table", "e2e furniture"].map((q, i) => ({ keys: [q], clicks: 30 - i * 5, impressions: 600, ctr: 0.05, position: 4 + i })) });
    return json({ rows: [] });
  }
  return null;
}

function analytics(method, url, body) {
  if (url.startsWith("https://analyticsadmin.googleapis.com/") && url.includes("/accountSummaries"))
    return json({ accountSummaries: [{ displayName: "E2E Analytics", propertySummaries: [{ property: "properties/424242", displayName: "Google Site GA4" }] }] });
  if (url.startsWith("https://analyticsdata.googleapis.com/") && url.endsWith(":runReport")) {
    const dims = (body?.dimensions ?? []).map((d) => d.name);
    const range = body?.dateRanges?.[0];
    if (dims.length === 1 && dims[0] === "date" && range) {
      const rows = days(range.startDate, range.endDate).map((d) => ({
        dimensionValues: [{ value: d.replaceAll("-", "") }],
        metricValues: [{ value: "20" }, { value: "15" }, { value: "2" }, { value: "0.6" }],
      }));
      return json({ rows, rowCount: rows.length });
    }
    return json({ rows: [], rowCount: 0 });
  }
  return null;
}

// ---- Gemini: the key decides the answer
function gemini(method, url, key) {
  if (!url.startsWith("https://generativelanguage.googleapis.com/")) return null;
  const good = key?.startsWith("AIzaE2E-GOOD");
  const busy = key?.startsWith("AIzaE2E-BUSY");
  if (url.includes(":generateContent")) {
    if (busy) return json({ error: { code: 429, message: "Resource exhausted" } }, 429);
    if (!good) return json({ error: { code: 400, message: "API key not valid" } }, 400);
    const answer = {
      suggestions: [
        { title: "E2E suggestion: tighten titles", detail: "Mocked answer: shorten the titles of the pages with the most impressions." },
        { title: "E2E suggestion: add internal links", detail: "Mocked answer: link the top pages to each other." },
      ],
    };
    return json({ candidates: [{ content: { parts: [{ text: JSON.stringify(answer) }] } }] });
  }
  if (method === "GET" && url.includes("/v1beta/models")) return good || busy ? json({ models: [{ name: "models/gemini-2.5-flash" }] }) : json({ error: { code: 400, message: "API key not valid" } }, 400);
  return null;
}

function log(entry) {
  const file = process.env.E2E_MOCK_LOG;
  if (file) appendFileSync(file, JSON.stringify(entry) + "\n");
}

globalThis.fetch = async (input, init = {}) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!MOCKED_HOSTS.test(url)) return realFetch(input, init);
  const method = (init.method ?? (typeof input === "object" && "method" in input ? input.method : "GET")).toUpperCase();
  const raw = typeof init.body === "string" ? init.body : init.body instanceof URLSearchParams ? init.body.toString() : "";
  let body = null;
  try {
    body = raw ? JSON.parse(raw) : null;
  } catch {
    body = null;
  }
  const headers = new Headers(init.headers);
  const { pathname } = new URL(url);

  let res = null;
  if (url.startsWith("https://oauth2.googleapis.com/token")) res = json({ access_token: "e2e-google-access-token", expires_in: 3600, token_type: "Bearer" });
  else if (url.startsWith("https://merchantapi.googleapis.com/")) res = merchant(method, pathname, body);
  else if (url.startsWith("https://www.googleapis.com/webmasters/")) res = searchConsole(method, pathname, body);
  else res = analytics(method, url, body) ?? gemini(method, url, headers.get("x-goog-api-key"));

  log({ method, url, body: raw, status: res ? res.status : 404, at: Date.now() });
  return res ?? notHandled(method, url);
};
