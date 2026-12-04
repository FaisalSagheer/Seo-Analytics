import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { apiError } from "@/lib/api";
import { applySubscriptionEvent, validSignature } from "@/lib/billing";

/**
 * Lemon Squeezy webhook: keeps each workspace's plan in step with its subscription.
 * Set its URL to https://<site>/api/billing/webhook and use the same signing secret as LEMONSQUEEZY_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  const secret = env().LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) return apiError(503, "LEMONSQUEEZY_WEBHOOK_SECRET is not set on the server.");
  // The signature covers the exact bytes sent, so the body is read as text before parsing
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-signature"), secret)) return apiError(401, "Invalid signature");
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return apiError(400, "The body isn't JSON");
  }
  const result = await applySubscriptionEvent(payload as Parameters<typeof applySubscriptionEvent>[0]);
  // 200 even when ignored, so Lemon Squeezy doesn't keep retrying events this app doesn't use
  return NextResponse.json({ data: { result } });
}
