import "server-only";
import { db } from "@/lib/db";
import type { Permission } from "@/lib/permissions";

// The roles every new workspace starts with. Admins can rename, edit or add to them on Team & roles.
const EDITOR: Permission[] = [
  "projects.create",
  "projects.edit",
  "projects.delete",
  "analytics.edit",
  "rankings.create",
  "rankings.edit",
  "rankings.delete",
  "audit.create",
  "backlinks.create",
  "backlinks.delete",
  "google.edit",
];

/**
 * A new customer's workspace on the Free plan, with Admin, Editor (the default for new
 * members) and Viewer roles. Returns the workspace and its Admin role, for the account that signed up.
 */
export async function createWorkspace(name: string) {
  return db.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({ data: { name: name.slice(0, 120) || "My workspace" } });
    const admin = await tx.role.create({
      data: { workspaceId: workspace.id, name: "Admin", description: "Full access, including team members, roles and billing.", permissions: [], isSystem: true },
    });
    await tx.role.createMany({
      data: [
        { workspaceId: workspace.id, name: "Editor", description: "Creates and edits projects, keywords and syncs.", permissions: EDITOR, isDefault: true },
        { workspaceId: workspace.id, name: "Viewer", description: "Read-only access to every project.", permissions: [] },
      ],
    });
    return { workspace, adminRoleId: admin.id };
  });
}

/**
 * Where a self-registered account goes. On a fresh server the first account takes over the
 * empty default workspace (and becomes its Admin); after that every sign-up gets its own.
 */
export async function workspaceForSignup(ownerName: string): Promise<string> {
  const fresh = await db.workspace.findFirst({ where: { id: "ws_default", users: { none: {} } }, select: { id: true } });
  if (fresh) return fresh.id;
  const { workspace } = await createWorkspace(`${ownerName}'s workspace`);
  return workspace.id;
}
