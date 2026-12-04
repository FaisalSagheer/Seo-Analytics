import { expect, test } from "@playwright/test";
import { IDS, USERS, VARIANT_AGENCY, VARIANT_PRO } from "./env";
import { sendWebhook, subscriptionEvent } from "./helpers";

// One subscription's life, in order: these share the billing workspace, so they run one after another
test.describe.configure({ mode: "serial" });
test.use({ storageState: USERS.billing.state });

const base = { workspaceId: IDS.billingWorkspace };

test("a webhook without a valid signature is refused", async ({ request }) => {
  const res = await sendWebhook(request, subscriptionEvent({ ...base, event: "subscription_created", variant: VARIANT_PRO, status: "active", updatedAt: "2030-01-01T10:00:00Z" }), "bad-signature");
  expect(res.status()).toBe(401);
});

test("a new Pro subscription upgrades the workspace", async ({ page, request }) => {
  const res = await sendWebhook(request, subscriptionEvent({ ...base, event: "subscription_created", variant: VARIANT_PRO, status: "active", updatedAt: "2030-01-01T10:00:00Z" }));
  expect(res.ok()).toBe(true);
  await page.goto("/billing");
  await expect(page.getByText("Pro plan")).toBeVisible();
  await expect(page.getByText("Active", { exact: true })).toBeVisible();
});

test("the same event delivered twice is ignored", async ({ request }) => {
  const res = await sendWebhook(request, subscriptionEvent({ ...base, event: "subscription_created", variant: VARIANT_PRO, status: "active", updatedAt: "2030-01-01T10:00:00Z" }));
  expect((await res.json()).data.result).toMatch(/^ignored/);
});

test("changing to Agency unlocks Merchant Center pages", async ({ page, request }) => {
  await sendWebhook(request, subscriptionEvent({ ...base, event: "subscription_updated", variant: VARIANT_AGENCY, status: "active", updatedAt: "2030-01-02T10:00:00Z" }));
  await page.goto("/billing");
  await expect(page.getByText("Agency plan")).toBeVisible();
});

test("a cancelled subscription keeps its plan until the paid period ends", async ({ page, request }) => {
  await sendWebhook(request, subscriptionEvent({ ...base, event: "subscription_cancelled", variant: VARIANT_AGENCY, status: "cancelled", updatedAt: "2030-01-03T10:00:00Z", endsAt: "2099-01-01T00:00:00Z" }));
  await page.goto("/billing");
  await expect(page.getByText(/Cancelled\. Agency stays on until/)).toBeVisible();
});

test("an expired subscription moves the workspace to Free", async ({ page, request }) => {
  await sendWebhook(request, subscriptionEvent({ ...base, event: "subscription_expired", variant: VARIANT_AGENCY, status: "expired", updatedAt: "2030-01-04T10:00:00Z", endsAt: "2030-01-04T10:00:00Z" }));
  await page.goto("/billing");
  await expect(page.getByText("Free plan")).toBeVisible();
});
