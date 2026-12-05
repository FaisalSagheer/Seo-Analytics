import { expect, test, type Page } from "@playwright/test";
import { GEMINI_KEYS, IDS } from "./env";
import { findRequests } from "./mock-log";

// Gemini is mocked inside the test server: the key decides the answer (good, busy or refused)

async function saveGeminiKey(page: Page, key: string) {
  await page.goto(`/projects/${IDS.agencyProject}/settings`);
  await page.locator("#gemini-key").fill(key);
  await page.getByRole("button", { name: /^(Save|Replace) key$/ }).click();
}

async function askAssistant(page: Page, projectId: string) {
  await page.goto(`/projects/${projectId}`);
  await page.getByRole("button", { name: "Get suggestions for this page" }).click();
  await page.getByRole("button", { name: "Get suggestions", exact: true }).click();
}

test("a key Google refuses isn't saved", async ({ page }) => {
  await saveGeminiKey(page, GEMINI_KEYS.bad);
  await expect(page.getByText("Google rejected this key. Check it in Google AI Studio and try again.")).toBeVisible();
});

test("a working key is checked and saved", async ({ page }) => {
  await saveGeminiKey(page, GEMINI_KEYS.good);
  await expect(page.getByText(`Gemini key verified and saved (…${GEMINI_KEYS.good.slice(-4)}).`)).toBeVisible();
  const card = page.locator('[data-slot="card"]', { has: page.getByText("Gemini", { exact: true }) });
  await expect(card.getByText("Connected", { exact: true })).toBeVisible();
  await expect(card.getByText(`…${GEMINI_KEYS.good.slice(-4)}`)).toBeVisible();
});

test("the assistant shows Gemini's suggestions, from the project's data", async ({ page }) => {
  await askAssistant(page, IDS.googleProject);
  await expect(page.getByText("E2E suggestion: tighten titles")).toBeVisible();
  await expect(page.getByText("E2E suggestion: add internal links")).toBeVisible();
  // The project's numbers went to Gemini with the question
  expect(findRequests(":generateContent", "google-site.example").length).toBeGreaterThan(0);
});

test("without a key the assistant says where to add one", async ({ page }) => {
  await askAssistant(page, IDS.pickProject);
  await expect(page.getByText("Add a Gemini key under Project settings first.")).toBeVisible();
});

test("when Gemini is busy the assistant says to try again", async ({ page }) => {
  await askAssistant(page, IDS.busyProject);
  await expect(page.getByText("Gemini is busy right now. Try again in a minute.")).toBeVisible();
});
