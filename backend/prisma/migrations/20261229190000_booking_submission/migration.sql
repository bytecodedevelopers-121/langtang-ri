-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "submissionId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "bookings_submissionId_key" ON "bookings"("submissionId");
