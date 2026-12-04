import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import type { PlanKey } from "@/lib/plans";

/*
 * Lemon Squeezy, the merchant of record: it runs checkout, card payments, tax, invoices and the
 * customer portal. The app only starts checkouts and keeps each workspace's plan in step from webhooks.
 */

const API = "https://api.lemonsqueezy.com/v1";

type PaidPlan = Exclude<PlanKey, "FREE">;

export function variantFor(plan: PaidPlan): string {
  const e = env();
  const id = plan === "PRO" ? e.LEMONSQUEEZY_VARIANT_PRO : e.LEMONSQUEEZY_VARIANT_AGENCY;
  if (!id) throw new Error("Billing isn't set up on this server.");
  return id;
}

export function planForVariant(variantId: string | number | null | undefined): PaidPlan | null {
  const e = env();
  const id = String(variantId ?? "");
  if (id && id === e.LEMONSQUEEZY_VARIANT_PRO) return "PRO";
  if (id && id === e.LEMONSQUEEZY_VARIANT_AGENCY) return "AGENCY";
  return null;
}

async function lemon<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const key = env().LEMONSQUEEZY_API_KEY;
  if (!key) throw new Error("Billing isn't set up on this server.");
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method: init.method ?? "GET",
      headers: { Accept: "application/vnd.api+json", "Content-Type": "application/vnd.api+json", Authorization: `Bearer ${key}` },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error("Couldn't reach Lemon Squeezy. Try again in a moment.");
  }
  if (!res.ok) {
    const detail = (await res.json().catch(() => null)) as { errors?: { detail?: string }[] } | null;
    throw new Error(detail?.errors?.[0]?.detail ?? `Lemon Squeezy refused the request (error ${res.status}).`);
  }
  return (await res.json()) as T;
}

/** A hosted checkout for a plan. The workspace id travels with it and comes back on every webhook. */
export async function createCheckout(input: { workspaceId: string; plan: PaidPlan; email: string; name: string }) {
  const e = env();
  const res = await lemon<{ data: { attributes: { url: string } } }>("/checkouts", {
    method: "POST",
    body: {
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: { email: input.email, name: input.name, custom: { workspace_id: input.workspaceId } },
          product_options: { redirect_url: `${e.APP_URL}/billing?success=1` },
        },
        relationships: {
          store: { data: { type: "stores", id: String(e.LEMONSQUEEZY_STORE_ID) } },
          variant: { data: { type: "variants", id: variantFor(input.plan) } },
        },
      },
    },
  });
  return res.data.attributes.url;
}

/** Moves an existing subscription to another plan; Lemon Squeezy prorates it and sends a webhook. */
export async function changeSubscriptionPlan(subscriptionId: string, plan: PaidPlan) {
  await lemon(`/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: "PATCH",
    body: { data: { type: "subscriptions", id: subscriptionId, attributes: { variant_id: Number(variantFor(plan)) } } },
  });
}

/** The customer portal (card, invoices, cancel, resume). Its signed link expires, so it's fetched each time. */
export async function customerPortalUrl(subscriptionId: string) {
  const res = await lemon<{ data: { attributes: { urls?: { customer_portal?: string } } } }>(`/subscriptions/${encodeURIComponent(subscriptionId)}`);
  const url = res.data.attributes.urls?.customer_portal;
  if (!url) throw new Error("Lemon Squeezy didn't return a portal link for this subscription.");
  return url;
}

/** Webhooks are signed: X-Signature is the HMAC-SHA256 (hex) of the raw body with the webhook secret. */
export function validSignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody).digest("hex"));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

type SubscriptionEvent = {
  meta?: { event_name?: string; custom_data?: { workspace_id?: string } };
  data?: {
    type?: string;
    id?: string;
    attributes?: { status?: string; variant_id?: number; customer_id?: number; renews_at?: string | null; ends_at?: string | null; updated_at?: string };
  };
};

const date = (v: string | null | undefined) => (v ? new Date(v) : null);

/**
 * Applies one subscription webhook to its workspace and says what happened. Only subscription
 * objects are read (their updates cover payments too); anything else is acknowledged and ignored.
 * An event older than the last one applied is skipped, so retries and out-of-order delivery are safe.
 */
export async function applySubscriptionEvent(payload: SubscriptionEvent): Promise<string> {
  const data = payload.data;
  if (data?.type !== "subscriptions" || !data.id || !data.attributes) return "ignored: not a subscription";
  const a = data.attributes;
  const workspaceId = payload.meta?.custom_data?.workspace_id;
  const workspace =
    (workspaceId ? await db.workspace.findUnique({ where: { id: workspaceId } }) : null) ??
    (await db.workspace.findUnique({ where: { lsSubscriptionId: data.id } }));
  if (!workspace) return "ignored: no matching workspace";

  const updatedAt = date(a.updated_at) ?? new Date();
  if (workspace.lsUpdatedAt && updatedAt <= workspace.lsUpdatedAt && workspace.lsSubscriptionId === data.id) return "ignored: older than the last update";

  const plan = planForVariant(a.variant_id);
  await db.workspace.update({
    where: { id: workspace.id },
    data: {
      // An unknown variant (a product not mapped in the env) leaves the plan as it was
      ...(plan ? { plan } : {}),
      lsSubscriptionId: data.id,
      lsVariantId: a.variant_id != null ? String(a.variant_id) : workspace.lsVariantId,
      lsCustomerId: a.customer_id != null ? String(a.customer_id) : workspace.lsCustomerId,
      subscriptionStatus: a.status ?? workspace.subscriptionStatus,
      renewsAt: date(a.renews_at),
      endsAt: date(a.ends_at),
      lsUpdatedAt: updatedAt,
    },
  });
  return `applied: ${payload.meta?.event_name ?? "subscription"} → ${plan ?? workspace.plan} (${a.status})`;
}
