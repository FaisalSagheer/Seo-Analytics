import "server-only";
import { db } from "@/lib/db";
import { PERMISSION_KEYS, sanitizePermissions, type ViewerRole } from "@/lib/permissions";

const NO_ROLE: ViewerRole = { id: null, name: "No role", isAdmin: false, seeAllProjects: false, permissions: [] };

/**
 * A user's role, read from the database on every request so a change on the
 * Team page applies at once. A user with no role gets the default role.
 */
export async function resolveRole(userId: string): Promise<ViewerRole> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true, workspaceId: true } });
  if (!user) return NO_ROLE;
  const role = user.role ?? (await db.role.findFirst({ where: { isDefault: true, workspaceId: user.workspaceId } }));
  if (!role) return NO_ROLE;
  return {
    id: role.id,
    name: role.name,
    isAdmin: role.isSystem,
    seeAllProjects: role.isSystem || role.seeAllProjects,
    permissions: role.isSystem ? PERMISSION_KEYS : sanitizePermissions(role.permissions),
  };
}

/**
 * Whether a user may open a project. It must be in their workspace; then roles that see
 * every project always may, everyone else only if they're a member. Every page and action
 * goes through this, so a project's existence is never revealed to others.
 */
export async function canViewProject(
  role: Pick<ViewerRole, "seeAllProjects">,
  user: { id: string; workspaceId: string },
  project: { id: string; workspaceId: string },
): Promise<boolean> {
  if (project.workspaceId !== user.workspaceId) return false;
  if (role.seeAllProjects) return true;
  const member = await db.projectMember.findUnique({ where: { projectId_userId: { projectId: project.id, userId: user.id } }, select: { userId: true } });
  return Boolean(member);
}

/** The projects in a user's workspace they may see, oldest first. */
export async function listProjectsFor(role: Pick<ViewerRole, "seeAllProjects">, user: { id: string; workspaceId: string }) {
  return db.project.findMany({
    where: role.seeAllProjects ? { workspaceId: user.workspaceId } : { workspaceId: user.workspaceId, members: { some: { userId: user.id } } },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { keywords: true } } },
  });
}

/** A workspace's first account becomes its Admin; everyone after gets its default role. */
export async function assignInitialRole(userId: string, workspaceId: string) {
  const [admin, hasAdmin, fallback] = await Promise.all([
    db.role.findFirst({ where: { isSystem: true, workspaceId } }),
    db.user.count({ where: { workspaceId, role: { isSystem: true } } }),
    db.role.findFirst({ where: { isDefault: true, workspaceId } }),
  ]);
  const roleId = !hasAdmin && admin ? admin.id : fallback?.id;
  if (roleId) await db.user.update({ where: { id: userId }, data: { roleId } });
}
