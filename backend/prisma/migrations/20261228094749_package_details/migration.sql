-- AlterTable
ALTER TABLE "packages" ADD COLUMN     "details" JSONB,
ADD COLUMN     "route" JSONB;

-- CreateTable
CREATE TABLE "package_departures" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "price" DECIMAL(10,2),
    "spotsLeft" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "package_departures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "package_departures_startDate_idx" ON "package_departures"("startDate");

-- CreateIndex
CREATE UNIQUE INDEX "package_departures_packageId_startDate_key" ON "package_departures"("packageId", "startDate");

-- AddForeignKey
ALTER TABLE "package_departures" ADD CONSTRAINT "package_departures_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
