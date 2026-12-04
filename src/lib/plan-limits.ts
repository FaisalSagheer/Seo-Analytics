import "server-only";
import { db } from "@/lib/db";
import { getWorkspace } from "@/lib/session";
import { effectivePlan, PLANS, type PlanInfo } from "@/lib/plans";
import { fail } from "@/lib/actions/result";

/** The signed-in user's workspace plan, with its limits. */
export async function currentPlan() {
  const workspace = await getWorkspace();
  const key = effectivePlan(workspace);
  return { key, ...PLANS[key], workspace };
}

const upgrade = (what: string, plan: PlanInfo) => fail(`${what} The ${plan.label} plan doesn't include more. An admin can upgrade on the Billing page.`);

/** A failure when the workspace already has as many projects as its plan allows. Demo projects don't count. */
export async function projectLimit() {
  const plan = await currentPlan();
  if (plan.projects == null) return null;
  const used = await db.project.count({ where: { workspaceId: plan.workspace.id, isDemo: false } });
  return used >= plan.projects ? upgrade(`Your workspace has ${used} of ${plan.projects} project${plan.projects === 1 ? "" : "s"}.`, plan) : null;
}

/** A failure when adding these phrases would take the project past its keyword limit. */
export async function keywordLimit(projectId: string, phrases: string[], isDemo: boolean) {
  if (isDemo) return null;
  const plan = await currentPlan();
  const [used, existing] = await Promise.all([
    db.keyword.count({ where: { projectId } }),
    db.keyword.count({ where: { projectId, phrase: { in: phrases } } }),
  ]);
  const after = used + phrases.length - existing;
  if (after <= plan.keywordsPerProject) return null;
  const room = Math.max(0, plan.keywordsPerProject - used);
  return upgrade(`This project tracks ${used} of ${plan.keywordsPerProject} keywords, so ${room === 0 ? "no more fit" : `only ${room} more fit`}.`, plan);
}

/** A failure when the plan doesn't include Merchant Center or client roles. */
export async function featureLimit(feature: "merchantCenter" | "clientRoles") {
  const plan = await currentPlan();
  if (plan[feature]) return null;
  return fail(
    feature === "merchantCenter"
      ? `Merchant Center is part of the Agency plan, and this workspace is on ${plan.label}. An admin can upgrade on the Billing page.`
      : `Client roles (seeing only chosen projects) are part of the Agency plan, and this workspace is on ${plan.label}. An admin can upgrade on the Billing page.`,
  );
}
