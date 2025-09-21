/*
  Warnings:

  - You are about to drop the `ForensicFile` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."EvidenceType" AS ENUM ('FILE', 'URL', 'SMS');

-- DropForeignKey
ALTER TABLE "public"."FileAccessLog" DROP CONSTRAINT "FileAccessLog_fileId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ForensicFile" DROP CONSTRAINT "ForensicFile_uploadedBy_fkey";

-- DropTable
DROP TABLE "public"."ForensicFile";

-- CreateTable
CREATE TABLE "public"."Evidence" (
    "id" SERIAL NOT NULL,
    "type" "public"."EvidenceType" NOT NULL,
    "cid" TEXT,
    "originalName" TEXT,
    "mimeType" TEXT,
    "originalSize" INTEGER,
    "encryptedSize" INTEGER,
    "url" TEXT,
    "senderNumber" TEXT,
    "messageContent" TEXT,
    "receivedAt" TIMESTAMP(3),
    "hash" TEXT NOT NULL,
    "uploadedBy" INTEGER NOT NULL,
    "caseId" TEXT,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "tags" TEXT[],
    "isPinned" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evidence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Evidence_cid_key" ON "public"."Evidence"("cid");

-- CreateIndex
CREATE INDEX "Evidence_cid_idx" ON "public"."Evidence"("cid");

-- CreateIndex
CREATE INDEX "Evidence_uploadedBy_idx" ON "public"."Evidence"("uploadedBy");

-- CreateIndex
CREATE INDEX "Evidence_caseId_idx" ON "public"."Evidence"("caseId");

-- CreateIndex
CREATE INDEX "Evidence_createdAt_idx" ON "public"."Evidence"("createdAt");

-- CreateIndex
CREATE INDEX "Evidence_type_idx" ON "public"."Evidence"("type");

-- AddForeignKey
ALTER TABLE "public"."Evidence" ADD CONSTRAINT "Evidence_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FileAccessLog" ADD CONSTRAINT "FileAccessLog_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "public"."Evidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;
