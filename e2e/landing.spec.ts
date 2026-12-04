import { expect, test } from "@playwright/test";

// Visitors who aren't signed in
test.use({ storageState: { cookies: [], origins: [] } });

test("shows the landing page to signed-out visitors", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Search, traffic and your store, on one page." })).toBeVisible();
  await expect(page.getByRole("link", { name: "See how it works" })).toBeVisible();
});

test("pricing buttons lead to sign-up with the chosen plan", async ({ page }) => {
  await page.goto("/");
  const pricing = page.locator("#pricing");
  await expect(pricing.getByRole("link", { name: "Start free" })).toHaveAttribute("href", "/sign-up?plan=free");
  await expect(pricing.getByRole("link", { name: "Choose Pro" })).toHaveAttribute("href", "/sign-up?plan=pro");
  await expect(pricing.getByRole("link", { name: "Choose Agency" })).toHaveAttribute("href", "/sign-up?plan=agency");
});

test("fits a phone screen without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
