import { Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { HeaderContext } from "@/components/dashboard/header-context";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { listProjectsFor } from "@/lib/roles";
import { getViewerRole, getWorkspace, requireUser } from "@/lib/session";
import { effectivePlan, PLANS } from "@/lib/plans";
import { PermissionsProvider } from "@/components/permissions-provider";
import { FilterPendingArea } from "@/components/dashboard/filter-pending";
import { AppTour } from "@/components/app-tour";
import { AssistantSphere } from "@/components/assistant/assistant-sphere";

/**
 * The signed-in shell is per-user (session + project list). SidebarProvider and
 * Sidebar live in the same boundary on purpose: if the Sidebar hydrated after
 * the provider, the provider's isMobile would already be true on phones and the
 * Sidebar would render its mobile branch against desktop server HTML.
 * Pages below still stream on their own through loading.tsx.
 */
async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const role = await getViewerRole();
  const [projects, workspace] = await Promise.all([listProjectsFor(role, user), getWorkspace()]);
  return (
    <PermissionsProvider role={role}>
    <AppTour tourSeen={user.tourSeen} pageToursSeen={user.pageToursSeen}>
    <SidebarProvider>
      <AppSidebar
        merchantLocked={!PLANS[effectivePlan(workspace)].merchantCenter}
        projects={projects.map((p) => ({ id: p.id, name: p.name, domain: p.domain, isDemo: p.isDemo }))}
        user={{ name: user.name, email: user.email, image: user.image }}
      />
      <SidebarInset>
        <header className="bg-background/85 sticky top-0 z-10 flex h-14 items-center gap-3 border-b px-4 backdrop-blur md:px-6">
          <SidebarTrigger />
          <span aria-hidden className="bg-border h-5 w-px" />
          <HeaderContext projects={projects.map((p) => ({ id: p.id, name: p.name, domain: p.domain }))} />
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6 [&_[data-filter-pending]>*:not(:first-child):not([data-skeleton])]:hidden">
          <FilterPendingArea>{children}</FilterPendingArea>
        </div>
      </SidebarInset>
      <AssistantSphere />
    </SidebarProvider>
    </AppTour>
    </PermissionsProvider>
  );
}

// Plain markup shaped like the shell; SidebarMenuSkeleton picks a random width, which can't prerender
function ShellFallback() {
  return (
    <div className="flex min-h-svh">
      <div className="bg-sidebar hidden w-64 shrink-0 flex-col gap-2 border-r p-2 md:flex">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <div className="mt-4 flex flex-col gap-2">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        <div className="h-14 border-b" />
      </div>
    </div>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
