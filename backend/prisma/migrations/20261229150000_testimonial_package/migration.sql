-- AlterTable
ALTER TABLE "testimonials" ADD COLUMN     "packageId" TEXT;

-- CreateIndex
CREATE INDEX "testimonials_packageId_idx" ON "testimonials"("packageId");

-- AddForeignKey
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
