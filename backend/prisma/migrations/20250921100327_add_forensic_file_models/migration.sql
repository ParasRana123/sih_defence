-- CreateTable
CREATE TABLE "public"."ForensicFile" (
    "id" SERIAL NOT NULL,
    "cid" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "originalSize" INTEGER NOT NULL,
    "encryptedSize" INTEGER NOT NULL,
    "hash" TEXT NOT NULL,
    "uploadedBy" INTEGER NOT NULL,
    "caseId" TEXT,
    "description" TEXT,
    "tags" TEXT[],
    "isPinned" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ForensicFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."FileAccessLog" (
    "id" SERIAL NOT NULL,
    "fileId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "action" TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FileAccessLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ForensicFile_cid_key" ON "public"."ForensicFile"("cid");

-- CreateIndex
CREATE INDEX "ForensicFile_cid_idx" ON "public"."ForensicFile"("cid");

-- CreateIndex
CREATE INDEX "ForensicFile_uploadedBy_idx" ON "public"."ForensicFile"("uploadedBy");

-- CreateIndex
CREATE INDEX "ForensicFile_caseId_idx" ON "public"."ForensicFile"("caseId");

-- CreateIndex
CREATE INDEX "ForensicFile_createdAt_idx" ON "public"."ForensicFile"("createdAt");

-- CreateIndex
CREATE INDEX "FileAccessLog_fileId_idx" ON "public"."FileAccessLog"("fileId");

-- CreateIndex
CREATE INDEX "FileAccessLog_userId_idx" ON "public"."FileAccessLog"("userId");

-- CreateIndex
CREATE INDEX "FileAccessLog_timestamp_idx" ON "public"."FileAccessLog"("timestamp");

-- AddForeignKey
ALTER TABLE "public"."ForensicFile" ADD CONSTRAINT "ForensicFile_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FileAccessLog" ADD CONSTRAINT "FileAccessLog_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "public"."ForensicFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
