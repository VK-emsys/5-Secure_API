-- CreateEnum
CREATE TYPE "AccessDirection" AS ENUM ('PROVIDE', 'RECEIVE');

-- CreateTable
CREATE TABLE "Company" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Entity" (
    "id" UUID NOT NULL,
    "entityCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerCompanyId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Entity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntityAccess" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "entityId" UUID NOT NULL,
    "direction" "AccessDirection" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EntityAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiCredential" (
    "id" UUID NOT NULL,
    "accessId" UUID NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApiCredential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Schedule" (
    "id" UUID NOT NULL,
    "entityId" UUID NOT NULL,
    "providerCompanyId" UUID NOT NULL,
    "scheduleDate" DATE NOT NULL,
    "timezone" TEXT NOT NULL,
    "intervalMinutes" INTEGER NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Schedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduleBlock" (
    "id" UUID NOT NULL,
    "scheduleId" UUID NOT NULL,
    "blockIndex" INTEGER NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "ScheduleBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiAuditLog" (
    "id" UUID NOT NULL,
    "companyId" UUID,
    "entityId" UUID,
    "credentialId" UUID,
    "action" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL,
    "statusCode" INTEGER,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Entity_entityCode_key" ON "Entity"("entityCode");

-- CreateIndex
CREATE INDEX "Entity_ownerCompanyId_idx" ON "Entity"("ownerCompanyId");

-- CreateIndex
CREATE INDEX "EntityAccess_entityId_direction_idx" ON "EntityAccess"("entityId", "direction");

-- CreateIndex
CREATE INDEX "EntityAccess_companyId_isActive_idx" ON "EntityAccess"("companyId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "EntityAccess_companyId_entityId_direction_key" ON "EntityAccess"("companyId", "entityId", "direction");

-- CreateIndex
CREATE UNIQUE INDEX "ApiCredential_accessId_key" ON "ApiCredential"("accessId");

-- CreateIndex
CREATE UNIQUE INDEX "ApiCredential_username_key" ON "ApiCredential"("username");

-- CreateIndex
CREATE INDEX "ApiCredential_isActive_lockedUntil_idx" ON "ApiCredential"("isActive", "lockedUntil");

-- CreateIndex
CREATE INDEX "Schedule_entityId_scheduleDate_createdAt_idx" ON "Schedule"("entityId", "scheduleDate", "createdAt");

-- CreateIndex
CREATE INDEX "Schedule_providerCompanyId_createdAt_idx" ON "Schedule"("providerCompanyId", "createdAt");

-- CreateIndex
CREATE INDEX "Schedule_entityId_providerCompanyId_scheduleDate_idx" ON "Schedule"("entityId", "providerCompanyId", "scheduleDate");

-- CreateIndex
CREATE UNIQUE INDEX "Schedule_entityId_providerCompanyId_scheduleDate_revision_key" ON "Schedule"("entityId", "providerCompanyId", "scheduleDate", "revision");

-- CreateIndex
CREATE INDEX "ScheduleBlock_scheduleId_idx" ON "ScheduleBlock"("scheduleId");

-- CreateIndex
CREATE UNIQUE INDEX "ScheduleBlock_scheduleId_blockIndex_key" ON "ScheduleBlock"("scheduleId", "blockIndex");

-- CreateIndex
CREATE INDEX "ApiAuditLog_companyId_createdAt_idx" ON "ApiAuditLog"("companyId", "createdAt");

-- CreateIndex
CREATE INDEX "ApiAuditLog_entityId_createdAt_idx" ON "ApiAuditLog"("entityId", "createdAt");

-- CreateIndex
CREATE INDEX "ApiAuditLog_action_createdAt_idx" ON "ApiAuditLog"("action", "createdAt");

-- AddForeignKey
ALTER TABLE "Entity" ADD CONSTRAINT "Entity_ownerCompanyId_fkey" FOREIGN KEY ("ownerCompanyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntityAccess" ADD CONSTRAINT "EntityAccess_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntityAccess" ADD CONSTRAINT "EntityAccess_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "Entity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiCredential" ADD CONSTRAINT "ApiCredential_accessId_fkey" FOREIGN KEY ("accessId") REFERENCES "EntityAccess"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Schedule" ADD CONSTRAINT "Schedule_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "Entity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Schedule" ADD CONSTRAINT "Schedule_providerCompanyId_fkey" FOREIGN KEY ("providerCompanyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleBlock" ADD CONSTRAINT "ScheduleBlock_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "Schedule"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiAuditLog" ADD CONSTRAINT "ApiAuditLog_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiAuditLog" ADD CONSTRAINT "ApiAuditLog_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "Entity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiAuditLog" ADD CONSTRAINT "ApiAuditLog_credentialId_fkey" FOREIGN KEY ("credentialId") REFERENCES "ApiCredential"("id") ON DELETE SET NULL ON UPDATE CASCADE;
