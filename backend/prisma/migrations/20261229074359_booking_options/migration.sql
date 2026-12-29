-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "depositPercent" INTEGER;

-- CreateTable
CREATE TABLE "booking_options" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "isOpen" BOOLEAN NOT NULL DEFAULT false,
    "maxTravelers" INTEGER NOT NULL,
    "deposits" INTEGER[],
    "cardFeePercent" DECIMAL(4,2) NOT NULL,
    "addOns" JSONB NOT NULL,
    "groupDiscounts" JSONB NOT NULL,
    "promoCodes" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "booking_options_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "booking_options" ADD CONSTRAINT "booking_options_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
