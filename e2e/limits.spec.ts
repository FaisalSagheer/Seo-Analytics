import { expect, test } from "@playwright/test";
import { IDS, USERS } from "./env";

test.describe("Free plan", () => {
  // The seeded Free workspace already has 1 project with 25 keywords: both limits reached
  test.use({ storageState: USERS.free.state });

  test("a second project is refused", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByText("1 of 1 project on the Free plan")).toBeVisible();
    await page.getByRole("button", { name: "New project" }).click();
    await page.getByLabel("Name").fill("Second site");
    await page.getByLabel("Domain").fill("second-site.example");
    await page.getByRole("button", { name: "Create project" }).click();
    await expect(page.getByText(/1 of 1 project\. The Free plan doesn't include more/)).toBeVisible();
  });

  test("keywords past the limit are refused", async ({ page }) => {
    await page.goto(`/projects/${IDS.freeProject}/rankings`);
    await page.getByRole("button", { name: "Add keywords" }).first().click();
    await page.getByRole("textbox", { name: "Keywords" }).fill("one keyword too many");
    await page.getByRole("dialog").getByRole("button", { name: /add|track/i }).last().click();
    await expect(page.getByText(/tracks 25 of 25 keywords, so no more fit/)).toBeVisible();
  });

  test("Merchant Center shows the upgrade card", async ({ page }) => {
    await page.goto(`/projects/${IDS.freeProject}/shopping/products`);
    await expect(page.getByText("Merchant Center is on the Agency plan")).toBeVisible();
    await expect(page.getByRole("link", { name: "See plans" })).toHaveAttribute("href", "/billing");
  });
});

test.describe("Agency plan", () => {
  test("Merchant Center opens", async ({ page }) => {
    await page.goto(`/projects/${IDS.agencyProject}/shopping/products`);
    await expect(page.getByRole("heading", { level: 1, name: "Products" })).toBeVisible();
    await expect(page.getByText("Merchant Center is on the Agency plan")).toHaveCount(0);
  });
});
