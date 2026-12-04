import type { Metadata } from "next";
import { CheckIcon, InfoIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { ChoosePlanButton, ManageSubscriptionButton } from "@/components/billing/plan-buttons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { billingConfigured } from "@/lib/env";
import { effectivePlan, PLAN_ORDER, PLANS, type PlanKey } from "@/lib/plans";
import { getWorkspace, requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Billing" };

const STATUS: Record<string, string> = {
  active: "Active",
  on_trial: "On trial",
  past_due: "Payment failed, retrying",
  unpaid: "Unpaid",
  cancelled: "Cancelled",
  expired: "Expired",
  paused: "Paused",
};

function features(key: PlanKey) {
  const p = PLANS[key];
  return [
    p.projects == null ? "Unlimited projects" : `${p.projects} project${p.projects === 1 ? "" : "s"}`,
    `${p.keywordsPerProject.toLocaleString()} tracked keywords per project`,
    "Search Console, GA4, rankings, site audit, backlinks",
    "Gemini assistant (your own key)",
    ...(p.merchantCenter ? ["Merchant Center"] : []),
    ...(p.clientRoles ? ["Client roles that see only chosen projects"] : []),
  ];
}

export default async function BillingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const [workspace, sp] = await Promise.all([getWorkspace(), searchParams]);
  const current = effectivePlan(workspace);
  const [projects, biggest] = await Promise.all([
    db.project.count({ where: { workspaceId: workspace.id, isDemo: false } }),
    db.keyword.groupBy({ by: ["projectId"], where: { project: { workspaceId: workspace.id, isDemo: false } }, _count: true, orderBy: { _count: { projectId: "desc" } }, take: 1 }),
  ]);
  const plan = PLANS[current];
  const configured = billingConfigured();
  const hasSubscription = Boolean(workspace.lsSubscriptionId);
  // A plan set without a subscription (the original workspace, or one set by hand) isn't billed here
  const manual = !hasSubscription && current !== "FREE";
  const fmt = (d: Date | null) => (d ? d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : null);

  return (
    <>
      <PageHeader title="Billing" description={workspace.name} />
      <div className="flex max-w-5xl flex-col gap-6">
        {sp.success === "1" && (
          <Alert>
            <CheckIcon />
            <AlertTitle>Thanks for subscribing</AlertTitle>
            <AlertDescription>Your plan updates here as soon as Lemon Squeezy confirms the payment, usually within a minute. Refresh to check.</AlertDescription>
          </Alert>
        )}
        {!configured && (
          <Alert>
            <InfoIcon />
            <AlertTitle>Billing isn&apos;t set up on this server</AlertTitle>
            <AlertDescription>Add the Lemon Squeezy settings (API key, store, webhook secret and the two plan variants) to turn on upgrades.</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {plan.label} plan
              {workspace.subscriptionStatus && <Badge variant={workspace.subscriptionStatus === "active" ? "secondary" : "outline"}>{STATUS[workspace.subscriptionStatus] ?? workspace.subscriptionStatus}</Badge>}
              {manual && <Badge variant="outline">Not billed</Badge>}
            </CardTitle>
            <CardDescription>
              {manual
                ? "This plan was set without a subscription, so nothing is charged for it."
                : workspace.subscriptionStatus === "cancelled" && workspace.endsAt
                  ? `Cancelled. ${PLANS[workspace.plan].label} stays on until ${fmt(workspace.endsAt)}, then the workspace moves to Free.`
                  : workspace.renewsAt && hasSubscription && current !== "FREE"
                    ? `Renews on ${fmt(workspace.renewsAt)}.`
                    : plan.tagline}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground text-sm">Projects</p>
              <p className="text-2xl font-semibold tabular-nums">
                {projects}
                <span className="text-muted-foreground text-base font-normal"> / {plan.projects ?? "unlimited"}</span>
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Most keywords in one project</p>
              <p className="text-2xl font-semibold tabular-nums">
                {biggest[0]?._count ?? 0}
                <span className="text-muted-foreground text-base font-normal"> / {plan.keywordsPerProject.toLocaleString()}</span>
              </p>
            </div>
          </CardContent>
          {hasSubscription && configured && (
            <CardFooter className="flex-wrap gap-3">
              <ManageSubscriptionButton />
              <span className="text-muted-foreground text-sm">Change card, download invoices, cancel or resume.</span>
            </CardFooter>
          )}
        </Card>

        {!manual && (
          <div className="grid gap-4 md:grid-cols-3">
            {PLAN_ORDER.map((key) => {
              const isCurrent = key === current;
              return (
                <Card key={key} className={isCurrent ? "ring-primary ring-2" : undefined}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {PLANS[key].label}
                      {isCurrent && <Badge>Current</Badge>}
                    </CardTitle>
                    <CardDescription>{PLANS[key].tagline}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex flex-col gap-2 text-sm">
                      {features(key).map((f) => (
                        <li key={f} className="flex gap-2">
                          <CheckIcon className="text-primary mt-0.5 size-4 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  {key !== "FREE" && (
                    <CardFooter className="mt-auto">
                      <ChoosePlanButton plan={key} label={isCurrent ? "Your plan" : `Choose ${PLANS[key].label}`} disabled={isCurrent || !configured} />
                    </CardFooter>
                  )}
                </Card>
              );
            })}
          </div>
        )}
        {!manual && <p className="text-muted-foreground text-sm">Payments, tax and invoices are handled by Lemon Squeezy. To go back to Free, cancel in Manage subscription; nothing is deleted.</p>}
      </div>
    </>
  );
}
