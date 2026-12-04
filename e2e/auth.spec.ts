import { expect, test } from "@playwright/test";
import { uniqueAddress } from "./helpers";

test.describe("signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("a wrong password is refused", async ({ page }) => {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueAddress() });
    await page.goto("/sign-in");
    await page.getByLabel("Email").fill("free-admin@e2e.test");
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByText("Wrong email or password.")).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test("signing up creates a new workspace on the Free plan", async ({ page }) => {
    const email = `new-${Date.now()}-${test.info().workerIndex}@e2e.test`;
    await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueAddress() });
    await page.goto("/sign-up");
    await page.getByLabel("Name").fill("New Customer");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("a-good-password-1");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByText("0 of 1 project on the Free plan")).toBeVisible();
    // A fresh workspace sees none of the other customers' projects
    await expect(page.getByText("agency-site.example")).toHaveCount(0);
  });

  test("signing up from a paid plan lands on Billing", async ({ page }) => {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueAddress() });
    await page.goto("/sign-up?plan=pro");
    await page.getByLabel("Name").fill("Pro Customer");
    await page.getByLabel("Email").fill(`pro-${Date.now()}-${test.info().workerIndex}@e2e.test`);
    await page.getByLabel("Password").fill("a-good-password-1");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/billing$/);
    await expect(page.getByRole("heading", { level: 1, name: "Billing" })).toBeVisible();
  });
});

test("a signed-in visitor to the home page goes to their projects", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/projects$/);
});
