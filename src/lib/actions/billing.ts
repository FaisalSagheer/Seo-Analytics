"use server";

import { getViewerRole, getWorkspace, requireUser } from "@/lib/session";
import { billingConfigured } from "@/lib/env";
import { changeSubscriptionPlan, createCheckout, customerPortalUrl } from "@/lib/billing";
import { effectivePlan } from "@/lib/plans";
import { fail, ok, type ActionResult } from "@/lib/actions/result";

async function billingAdmin() {
  if (!(await getViewerRole()).isAdmin) return fail("Only admins can manage billing.");
  if (!billingConfigured()) return fail("Billing isn't set up on this server.");
  return null;
}

/**
 * Upgrade or change plan. Without a live subscription this opens Lemon Squeezy's checkout; with one
 * it moves that subscription to the new plan (prorated), so a workspace never pays for two.
 */
export async function choosePlan(plan: "PRO" | "AGENCY"): Promise<ActionResult<{ url: string | null }>> {
  const blocked = await billingAdmin();
  if (blocked) return blocked;
  if (plan !== "PRO" && plan !== "AGENCY") return fail("Unknown plan.");
  const [user, workspace] = await Promise.all([requireUser(), getWorkspace()]);
  try {
    const live = workspace.lsSubscriptionId && effectivePlan(workspace) !== "FREE";
    if (live) {
      await changeSubscriptionPlan(workspace.lsSubscriptionId!, plan);
      return ok({ url: null });
    }
    return ok({ url: await createCheckout({ workspaceId: workspace.id, plan, email: user.email, name: user.name }) });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Couldn't start the checkout.");
  }
}

/** A fresh link to Lemon Squeezy's customer portal: card, invoices, cancel or resume. */
export async function openBillingPortal(): Promise<ActionResult<{ url: string }>> {
  const blocked = await billingAdmin();
  if (blocked) return blocked;
  const workspace = await getWorkspace();
  if (!workspace.lsSubscriptionId) return fail("This workspace has no subscription yet.");
  try {
    return ok({ url: await customerPortalUrl(workspace.lsSubscriptionId) });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Couldn't open the billing portal.");
  }
}
