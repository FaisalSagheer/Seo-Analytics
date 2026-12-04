import { expect, test } from "@playwright/test";
import { IDS, USERS } from "./env";

// One customer must never see another's data. The Free workspace's admin tries to reach the Agency one's.
test.use({ storageState: USERS.free.state });

test("another workspace's project answers 'not found'", async ({ page }) => {
  for (const path of ["", "/settings", "/rankings", "/shopping"]) {
    await page.goto(`/projects/${IDS.agencyProject}${path}`);
    await expect(page.getByText(/could not be found|not found/i).first()).toBeVisible();
    await expect(page.getByText("agency-site.example")).toHaveCount(0);
  }
});

test("the projects list shows only this workspace's projects", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.getByText("free-site.example")).toBeVisible();
  await expect(page.getByText("agency-site.example")).toHaveCount(0);
});

test("Team & roles lists only this workspace's people", async ({ page }) => {
  await page.goto("/team");
  await expect(page.getByRole("cell", { name: USERS.free.email })).toBeVisible();
  await expect(page.getByRole("cell", { name: USERS.agency.email })).toHaveCount(0);
});
