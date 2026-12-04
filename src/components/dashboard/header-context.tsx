"use client";

import { usePathname } from "next/navigation";

/** The open project's name and domain in the top bar, so it's clear which website a page is about. */
export function HeaderContext({ projects }: { projects: { id: string; name: string; domain: string }[] }) {
  const pathname = usePathname();
  const id = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const project = id ? projects.find((p) => p.id === id) : null;
  if (!project) return null;
  return (
    <div className="flex min-w-0 items-baseline gap-2 text-sm">
      <span className="truncate font-medium">{project.name}</span>
      <span className="text-muted-foreground hidden truncate sm:inline">{project.domain}</span>
    </div>
  );
}
