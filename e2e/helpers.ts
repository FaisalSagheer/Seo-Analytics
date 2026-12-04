import { createHmac } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";
import { WEBHOOK_SECRET } from "./env";

/** A made-up address for one test, so per-address rate limits don't carry over between tests or runs. */
export function uniqueAddress() {
  const n = Date.now() + Math.floor(Math.random() * 1e6);
  return `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`;
}

/** Posts a Lemon Squeezy-style webhook, signed like Lemon Squeezy signs it unless a signature is given. */
export async function sendWebhook(request: APIRequestContext, body: unknown, signature?: string) {
  const raw = JSON.stringify(body);
  return request.post("/api/billing/webhook", {
    data: raw,
    headers: { "content-type": "application/json", "x-signature": signature ?? createHmac("sha256", WEBHOOK_SECRET).update(raw).digest("hex") },
  });
}

export function subscriptionEvent(input: { workspaceId: string; event: string; variant: string; status: string; updatedAt: string; endsAt?: string | null }) {
  return {
    meta: { event_name: input.event, custom_data: { workspace_id: input.workspaceId } },
    data: {
      type: "subscriptions",
      id: "sub_e2e_1",
      attributes: {
        status: input.status,
        variant_id: Number(input.variant),
        customer_id: 4242,
        renews_at: "2099-01-01T00:00:00Z",
        ends_at: input.endsAt ?? null,
        updated_at: input.updatedAt,
      },
    },
  };
}
