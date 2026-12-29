-- CreateEnum
CREATE TYPE "CacheRefreshStatus" AS ENUM ('PENDING', 'DONE', 'FAILED');

-- CreateTable
CREATE TABLE "site_pages" (
    "key" TEXT NOT NULL,
    "draft" JSONB NOT NULL,
    "published" JSONB,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,
    "publishedAt" TIMESTAMP(3),
    "publishedById" TEXT,

    CONSTRAINT "site_pages_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "site_page_revisions" (
    "id" TEXT NOT NULL,
    "pageKey" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,

    CONSTRAINT "site_page_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cache_refreshes" (
    "id" TEXT NOT NULL,
    "tags" TEXT[],
    "paths" TEXT[],
    "status" "CacheRefreshStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "cache_refreshes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_page_revisions_pageKey_createdAt_idx" ON "site_page_revisions"("pageKey", "createdAt");

-- CreateIndex
CREATE INDEX "cache_refreshes_status_nextAttemptAt_idx" ON "cache_refreshes"("status", "nextAttemptAt");

-- AddForeignKey
ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_page_revisions" ADD CONSTRAINT "site_page_revisions_pageKey_fkey" FOREIGN KEY ("pageKey") REFERENCES "site_pages"("key") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_page_revisions" ADD CONSTRAINT "site_page_revisions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
