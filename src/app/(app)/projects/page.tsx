import type { Metadata } from "next";
import Link from "next/link";
import { FolderPlusIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { DemoProjectButton } from "@/components/projects/demo-project-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { formatRelative } from "@/lib/format";
import { locationLabel } from "@/lib/markets";
import { listProjectsFor } from "@/lib/roles";
import { can, getViewerRole, requireUser } from "@/lib/session";
import { env } from "@/lib/env";
import { PagedList } from "@/components/performance/table-pager";
import { currentPlan } from "@/lib/plan-limits";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const viewer = await requireUser();
  const role = await getViewerRole();
  const [projects, sp, canCreate, plan] = await Promise.all([listProjectsFor(role, viewer), searchParams, can("projects.create"), currentPlan()]);
  const used = projects.filter((p) => !p.isDemo).length;
  const openNew = sp.new === "1" && canCreate;
  const demoEnabled = canCreate && env().DEMO_MODE;

  return (
    <>
      <PageHeader
        title="Projects"
        description={
          plan.projects == null ? null : (
            <>
              {used} of {plan.projects} project{plan.projects === 1 ? "" : "s"} on the {plan.label} plan
              {role.isAdmin && used >= plan.projects && (
                <>
                  {" · "}
                  <Link href="/billing" className="text-foreground underline underline-offset-4">
                    See plans
                  </Link>
                </>
              )}
            </>
          )
        }
        actions={
          canCreate && (
            <>
              {demoEnabled && <DemoProjectButton />}
              <NewProjectDialog defaultOpen={openNew} />
            </>
          )
        }
      />

      {projects.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderPlusIcon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              {demoEnabled
                ? "Create a project for your domain, or load a demo project with six months of sample data to look around first."
                : canCreate
                  ? "Create a project for your domain to start tracking it."
                  : "Your team hasn't created any projects yet. Ask an admin or editor to add one."}
            </EmptyDescription>
          </EmptyHeader>
          {demoEnabled && (
            <EmptyContent className="flex-row justify-center">
              <DemoProjectButton variant="default" />
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <PagedList as="div" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" items={projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="group rounded-xl focus-visible:outline-2">
              <Card className="group-hover:ring-primary/50 h-full gap-6 transition-shadow group-hover:shadow-[0_18px_40px_-24px_rgba(17,19,24,0.35)]">
                <CardHeader className="gap-2">
                  <CardDescription className="flex items-center justify-between gap-2 text-[0.7rem] font-medium tracking-[0.12em] uppercase">
                    <span className="truncate">{p.name}</span>
                    {p.isDemo && <Badge variant="secondary">Demo</Badge>}
                  </CardDescription>
                  <CardTitle className="truncate font-serif text-3xl leading-tight font-normal">{p.domain}</CardTitle>
                </CardHeader>
                <CardFooter className="text-muted-foreground mt-auto flex justify-between text-xs">
                  <span>
                    {p._count.keywords} keywords · {locationLabel(p.locationCode)}
                  </span>
                  <span>Synced {formatRelative(p.lastSyncedAt)}</span>
                </CardFooter>
              </Card>
            </Link>
          ))} />
      )}
    </>
  );
}
