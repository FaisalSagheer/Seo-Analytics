import { expect, test as setup } from "@playwright/test";
import { USERS } from "./env";

// Signs each seeded admin in through the real form once, and saves the session for the specs
for (const [role, account] of Object.entries(USERS)) {
  setup(`sign in as ${role}`, async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password").fill(account.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await page.context().storageState({ path: account.state });
  });
}
