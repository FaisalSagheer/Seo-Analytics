-- Workspaces: each customer gets its own users, roles, projects and invitations.
-- Everything that exists today moves into one "Default workspace" on the Agency plan, so nothing changes for it.

CREATE TABLE `workspace` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `plan` ENUM('FREE', 'PRO', 'AGENCY') NOT NULL DEFAULT 'FREE',
    `lsCustomerId` VARCHAR(64) NULL,
    `lsSubscriptionId` VARCHAR(64) NULL,
    `lsVariantId` VARCHAR(64) NULL,
    `subscriptionStatus` VARCHAR(32) NULL,
    `renewsAt` DATETIME(3) NULL,
    `endsAt` DATETIME(3) NULL,
    `lsUpdatedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Workspace_lsSubscriptionId_key`(`lsSubscriptionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `workspace` (`id`, `name`, `plan`, `createdAt`, `updatedAt`)
VALUES ('ws_default', 'Default workspace', 'AGENCY', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3));

-- Existing rows are filled in through a temporary default, which is then removed
ALTER TABLE `user` ADD COLUMN `workspaceId` VARCHAR(191) NOT NULL DEFAULT 'ws_default';
ALTER TABLE `user` ALTER COLUMN `workspaceId` DROP DEFAULT;
ALTER TABLE `role` ADD COLUMN `workspaceId` VARCHAR(191) NOT NULL DEFAULT 'ws_default';
ALTER TABLE `role` ALTER COLUMN `workspaceId` DROP DEFAULT;
ALTER TABLE `project` ADD COLUMN `workspaceId` VARCHAR(191) NOT NULL DEFAULT 'ws_default';
ALTER TABLE `project` ALTER COLUMN `workspaceId` DROP DEFAULT;
ALTER TABLE `invitation` ADD COLUMN `workspaceId` VARCHAR(191) NOT NULL DEFAULT 'ws_default';
ALTER TABLE `invitation` ALTER COLUMN `workspaceId` DROP DEFAULT;

-- Role names are unique within a workspace, not across all of them
DROP INDEX `role_name_key` ON `role`;
CREATE UNIQUE INDEX `role_workspaceId_name_key` ON `role`(`workspaceId`, `name`);

CREATE INDEX `User_workspaceId_idx` ON `user`(`workspaceId`);
CREATE INDEX `Project_workspaceId_idx` ON `project`(`workspaceId`);
CREATE INDEX `Invitation_workspaceId_idx` ON `invitation`(`workspaceId`);

ALTER TABLE `user` ADD CONSTRAINT `User_workspaceId_fkey` FOREIGN KEY (`workspaceId`) REFERENCES `workspace`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `role` ADD CONSTRAINT `Role_workspaceId_fkey` FOREIGN KEY (`workspaceId`) REFERENCES `workspace`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `project` ADD CONSTRAINT `Project_workspaceId_fkey` FOREIGN KEY (`workspaceId`) REFERENCES `workspace`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `invitation` ADD CONSTRAINT `Invitation_workspaceId_fkey` FOREIGN KEY (`workspaceId`) REFERENCES `workspace`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
