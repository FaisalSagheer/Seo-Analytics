/**
 * Replaces the suite's own test data (accounts ending in @e2e.test and the e2e workspaces), then seeds:
 *  - the default workspace (Agency, from the migrations) with an admin, a real project and a demo project
 *  - a Free workspace whose admin already has one project with 25 keywords (both limits reached)
 *  - a Free workspace used only by the billing webhook tests
 * Every account has finished its tours, so no tour card covers the page.
 */
import { randomUUID } from "node:crypto";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";
import { resolveDatabaseConfig } from "../src/lib/database-url";
import { seedDemoProject } from "../src/lib/demo/seed-project";
import { PAGE_TOURS } from "../src/lib/tour-pages";
import { IDS, USERS } from "./env";

const db = new PrismaClient({ adapter: new PrismaMariaDb(resolveDatabaseConfig()) });
const toursSeen = Object.keys(PAGE_TOURS).join(",");

async function user(workspaceId: string, roleId: string, account: { email: string; password: string }, name: string) {
  const id = randomUUID();
  await db.user.create({
    data: {
      id,
      workspaceId,
      roleId,
      email: account.email,
      name,
      emailVerified: true,
      tourSeenAt: new Date(),
      pageToursSeen: toursSeen,
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(account.password) } },
    },
  });
  return id;
}

async function freeWorkspace(id: string, name: string) {
  await db.workspace.create({ data: { id, name, plan: "FREE" } });
  const admin = await db.role.create({ data: { workspaceId: id, name: "Admin", permissions: [], isSystem: true } });
  await db.role.create({ data: { workspaceId: id, name: "Editor", permissions: ["projects.create", "rankings.create"], isDefault: true } });
  return admin.id;
}

/** Removes what earlier runs created. Deleting a workspace or user removes its projects and roles too. */
async function clearPreviousRun() {
  const testUsers = await db.user.findMany({ where: { email: { endsWith: "@e2e.test" } }, select: { id: true, workspaceId: true } });
  const ownWorkspaces = new Set([IDS.freeWorkspace, IDS.billingWorkspace, ...testUsers.map((u) => u.workspaceId)]);
  // The default workspace comes from the migrations and is shared, so only its test users go
  ownWorkspaces.delete("ws_default");
  await db.user.deleteMany({ where: { email: { endsWith: "@e2e.test" } } });
  await db.workspace.deleteMany({ where: { id: { in: [...ownWorkspaces] } } });
}

async function main() {
  await clearPreviousRun();
  // Agency: the default workspace the migrations create
  const agencyAdmin = await db.role.findFirstOrThrow({ where: { workspaceId: "ws_default", isSystem: true } });
  const agencyUser = await user("ws_default", agencyAdmin.id, USERS.agency, "Agency Admin");
  await db.project.create({
    data: { id: IDS.agencyProject, workspaceId: "ws_default", userId: agencyUser, name: "Agency Site", domain: "agency-site.example", members: { create: { userId: agencyUser } } },
  });
  await seedDemoProject(db, agencyUser, "ws_default");

  // Free: one project with 25 keywords, so both limits are already reached
  const freeAdmin = await freeWorkspace(IDS.freeWorkspace, "Free Co");
  const freeUser = await user(IDS.freeWorkspace, freeAdmin, USERS.free, "Free Admin");
  await db.project.create({
    data: { id: IDS.freeProject, workspaceId: IDS.freeWorkspace, userId: freeUser, name: "Free Site", domain: "free-site.example", members: { create: { userId: freeUser } } },
  });
  await db.keyword.createMany({ data: Array.from({ length: 25 }, (_, i) => ({ projectId: IDS.freeProject, phrase: `seeded keyword ${i}` })) });

  // Billing: only the webhook tests change this workspace's plan
  const billingAdmin = await freeWorkspace(IDS.billingWorkspace, "Billing Co");
  await user(IDS.billingWorkspace, billingAdmin, USERS.billing, "Billing Admin");
}

main()
  .then(() => db.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await db.$disconnect();
    process.exit(1);
  });
