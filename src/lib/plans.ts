/**
 * The subscription plans and what each allows. One source of truth for the limits the
 * server enforces, the Billing page and the pricing section. Prices live in Lemon Squeezy.
 */
export type PlanKey = "FREE" | "PRO" | "AGENCY";

export type PlanInfo = {
  label: string;
  tagline: string;
  /** Non-demo projects; null is unlimited */
  projects: number | null;
  keywordsPerProject: number;
  merchantCenter: boolean;
  /** Roles that see only the projects they're added to */
  clientRoles: boolean;
};

export const PLANS: Record<PlanKey, PlanInfo> = {
  FREE: { label: "Free", tagline: "One website, to try it out", projects: 1, keywordsPerProject: 25, merchantCenter: false, clientRoles: false },
  PRO: { label: "Pro", tagline: "For a business with a few websites", projects: 5, keywordsPerProject: 500, merchantCenter: false, clientRoles: false },
  AGENCY: { label: "Agency", tagline: "For agencies managing client websites", projects: null, keywordsPerProject: 2000, merchantCenter: true, clientRoles: true },
};

export const PLAN_ORDER: PlanKey[] = ["FREE", "PRO", "AGENCY"];

/** What a plan includes, as short lines for the Billing page and the pricing section. */
export function planFeatures(key: PlanKey): string[] {
  const p = PLANS[key];
  return [
    p.projects == null ? "Unlimited projects" : `${p.projects} project${p.projects === 1 ? "" : "s"}`,
    `${p.keywordsPerProject.toLocaleString("en-US")} tracked keywords per project`,
    "Search Console, GA4, rankings, site audit, backlinks",
    "Gemini assistant (your own key)",
    ...(p.merchantCenter ? ["Merchant Center"] : []),
    ...(p.clientRoles ? ["Client roles that see only chosen projects"] : []),
  ];
}

/** The paid-for fields the billing webhook keeps on a workspace. */
export type BillingState = { plan: PlanKey; lsSubscriptionId: string | null; subscriptionStatus: string | null; endsAt: Date | null };

/**
 * The plan a workspace actually gets right now. A plan set without a subscription (the default
 * workspace, or one set by hand) always applies. A subscription counts while it's active, on trial
 * or retrying a failed payment, and after cancelling until its paid period ends; otherwise Free.
 */
export function effectivePlan(w: BillingState, now = new Date()): PlanKey {
  if (!w.lsSubscriptionId) return w.plan;
  switch (w.subscriptionStatus) {
    case "active":
    case "on_trial":
    case "past_due":
      return w.plan;
    case "cancelled":
      return w.endsAt && w.endsAt > now ? w.plan : "FREE";
    default:
      return "FREE";
  }
}
