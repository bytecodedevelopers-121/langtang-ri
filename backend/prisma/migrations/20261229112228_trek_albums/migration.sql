-- CreateEnum
CREATE TYPE "TrekAlbumStatus" AS ENUM ('NEW', 'PUBLISHED', 'HIDDEN');

-- CreateTable
CREATE TABLE "trek_albums" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT,
    "trekName" TEXT NOT NULL,
    "trekMonth" DATE,
    "story" TEXT NOT NULL,
    "status" "TrekAlbumStatus" NOT NULL DEFAULT 'NEW',
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trek_albums_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trek_album_photos" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "caption" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "albumId" TEXT NOT NULL,

    CONSTRAINT "trek_album_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "trek_albums_status_createdAt_idx" ON "trek_albums"("status", "createdAt");

-- CreateIndex
CREATE INDEX "trek_album_photos_albumId_sortOrder_idx" ON "trek_album_photos"("albumId", "sortOrder");

-- AddForeignKey
ALTER TABLE "trek_album_photos" ADD CONSTRAINT "trek_album_photos_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "trek_albums"("id") ON DELETE CASCADE ON UPDATE CASCADE;

