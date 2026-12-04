import { Suspense } from "react";
import Link from "next/link";
import { LockIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { currentPlan } from "@/lib/plan-limits";
import { getViewerRole, requireProject } from "@/lib/session";

/** Merchant Center is part of the Agency plan: on other plans every page here shows how to get it. */
async function PlanGate({ children, params }: { children: React.ReactNode; params: Promise<{ projectId: string }> }) {
  // Access first: another workspace's project must answer "not found", not show the upgrade card
  await requireProject((await params).projectId);
  const [plan, role] = await Promise.all([currentPlan(), getViewerRole()]);
  if (plan.merchantCenter) return children;
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <LockIcon />
        </EmptyMedia>
        <EmptyTitle>Merchant Center is on the Agency plan</EmptyTitle>
        <EmptyDescription>
          This workspace is on {plan.label}. The Agency plan adds Merchant Center (products, shipping, promotions and more), client roles and unlimited projects.
          {role.isAdmin ? "" : " Ask an admin of this workspace to upgrade."}
        </EmptyDescription>
      </EmptyHeader>
      {role.isAdmin && (
        <Link href="/billing" className={buttonVariants({ size: "sm" })}>
          See plans
        </Link>
      )}
    </Empty>
  );
}

export default function ShoppingLayout({ children, params }: { children: React.ReactNode; params: Promise<{ projectId: string }> }) {
  return (
    <Suspense fallback={null}>
      <PlanGate params={params}>{children}</PlanGate>
    </Suspense>
  );
}
