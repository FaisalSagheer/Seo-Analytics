import { expect, test, type Page } from "@playwright/test";
import { GOOGLE, IDS } from "./env";
import { findRequests } from "./mock-log";

// Google is mocked inside the test server (e2e/mocks/google-gemini.mjs); the agency admin has a connected Google account

const propertiesCard = (page: Page) => page.locator('[data-slot="card"]', { has: page.getByText("Google properties", { exact: true }) });

test("Project settings show Google as connected, with the account's properties", async ({ page }) => {
  await page.goto(`/projects/${IDS.pickProject}/settings`);
  const googleCard = page.locator("#google-connection");
  await expect(googleCard.getByText("Connected", { exact: true })).toBeVisible();

  const card = propertiesCard(page);
  await card.getByRole("combobox").first().click();
  await expect(page.getByRole("option", { name: GOOGLE.site })).toBeVisible();
  await page.keyboard.press("Escape");
  await card.getByRole("combobox").nth(1).click();
  await expect(page.getByRole("option", { name: new RegExp(GOOGLE.ga4Name) })).toBeVisible();
  await page.keyboard.press("Escape");
  await card.getByRole("combobox", { name: "Merchant Center account" }).click();
  await expect(page.getByRole("option", { name: `${GOOGLE.store} (${GOOGLE.merchant})` })).toBeVisible();
});

test("choosing the Search Console site, GA4 property and store saves them", async ({ page }) => {
  await page.goto(`/projects/${IDS.pickProject}/settings`);
  const card = propertiesCard(page);
  await card.getByRole("combobox").first().click();
  await page.getByRole("option", { name: GOOGLE.site }).click();
  await card.getByRole("combobox").nth(1).click();
  await page.getByRole("option", { name: new RegExp(GOOGLE.ga4Name) }).click();
  await card.getByRole("combobox", { name: "Merchant Center account" }).click();
  await page.getByRole("option", { name: `${GOOGLE.store} (${GOOGLE.merchant})` }).click();
  await card.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Google properties saved. Sync to pull data.")).toBeVisible();

  await page.reload();
  await expect(propertiesCard(page).getByRole("combobox").first()).toContainText(GOOGLE.site);
  await expect(propertiesCard(page).getByRole("combobox", { name: "Merchant Center account" })).toContainText(`${GOOGLE.store} (${GOOGLE.merchant})`);
});

test("Sync Google pulls Search Console and GA4 data", async ({ page }) => {
  await page.goto(`/projects/${IDS.googleProject}/performance`);
  await page.getByRole("button", { name: "Sync Google" }).click();
  await expect(page.getByText("Data refreshed")).toBeVisible();

  const clicks = page.locator("[data-stat]").filter({ has: page.getByText("Clicks", { exact: true }) });
  await expect(clicks.locator('[data-slot="card-title"]')).not.toHaveText(/^0\b/);
  expect(findRequests("searchAnalytics/query", '"dimensions":["date"]').length).toBeGreaterThan(0);
  expect(findRequests(`properties/${GOOGLE.ga4}:runReport`).length).toBeGreaterThan(0);
});

test("a project without Google properties says Google isn't connected", async ({ page }) => {
  await page.goto(`/projects/${IDS.agencyProject}/performance`);
  await expect(page.getByText("Google isn't connected for this project")).toBeVisible();
});

test("Merchant Center lists the store's products", async ({ page }) => {
  await page.goto(`/projects/${IDS.googleProject}/shopping/products`);
  await expect(page.getByText("E2E Oak Chair", { exact: true })).toBeVisible();
  await expect(page.getByText("E2E Pine Table", { exact: true })).toBeVisible();
});

test("editing a product sends the new title to Merchant Center", async ({ page }) => {
  const title = `E2E Oak Chair ${Date.now()}`;
  await page.goto(`/projects/${IDS.googleProject}/shopping/products`);
  await page.getByRole("button", { name: "Edit E2E Oak Chair" }).click();
  const panel = page.getByRole("dialog");
  const titleField = panel.getByLabel("Title", { exact: true });
  await expect(titleField).toHaveValue("E2E Oak Chair");
  // fill() waits until the field is editable, which it isn't while the product is still loading
  await titleField.fill(title);
  await panel.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Product saved. Google may take a few minutes to update it.")).toBeVisible();
  expect(findRequests(/\/productInputs/, title).length).toBeGreaterThan(0);
});
