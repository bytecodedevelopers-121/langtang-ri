-- Promo codes become coupons, with rules and a count of their uses.
-- "booking_options"."promoCodes" stays for one release, so that the version before this one can still run.
-- CreateEnum
CREATE TYPE "CouponType" AS ENUM ('PERCENT', 'FIXED');

-- AlterTable
ALTER TABLE "booking_options" ALTER COLUMN "promoCodes" SET DEFAULT '[]';

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "couponId" TEXT,
ADD COLUMN     "discount" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "holdsCoupon" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "coupons" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "CouponType" NOT NULL,
    "value" DECIMAL(10,2) NOT NULL,
    "maxDiscount" DECIMAL(10,2),
    "minSubtotal" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "startsOn" DATE,
    "endsOn" DATE,
    "maxUses" INTEGER,
    "maxUsesPerCustomer" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "allPackages" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "editedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedById" TEXT,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CouponToPackage" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_CouponToPackage_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "coupons_code_key" ON "coupons"("code");

-- CreateIndex
CREATE INDEX "coupons_createdAt_idx" ON "coupons"("createdAt");

-- CreateIndex
CREATE INDEX "_CouponToPackage_B_index" ON "_CouponToPackage"("B");

-- CreateIndex
CREATE INDEX "bookings_couponId_idx" ON "bookings"("couponId");

-- AddForeignKey
ALTER TABLE "coupons" ADD CONSTRAINT "coupons_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CouponToPackage" ADD CONSTRAINT "_CouponToPackage_A_fkey" FOREIGN KEY ("A") REFERENCES "coupons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CouponToPackage" ADD CONSTRAINT "_CouponToPackage_B_fkey" FOREIGN KEY ("B") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- What the API checks as well. At most half off: a fixed amount needs a minimum of at least twice as much.
ALTER TABLE "coupons"
  ADD CONSTRAINT "coupons_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "coupons_value_check" CHECK ("value" > 0 AND (("type" = 'PERCENT' AND "value" <= 50) OR ("type" = 'FIXED' AND "minSubtotal" >= "value" * 2))),
  ADD CONSTRAINT "coupons_maxDiscount_check" CHECK ("maxDiscount" IS NULL OR ("type" = 'PERCENT' AND "maxDiscount" > 0)),
  ADD CONSTRAINT "coupons_dates_check" CHECK ("endsOn" >= "startsOn"),
  ADD CONSTRAINT "coupons_limits_check" CHECK ("minSubtotal" >= 0 AND "maxUses" > 0 AND "maxUsesPerCustomer" > 0),
  ADD CONSTRAINT "coupons_usedCount_check" CHECK ("usedCount" >= 0);

-- The codes that staff had saved keep working as they did: on every package, without an end or a limit.
INSERT INTO "coupons" ("id", "code", "name", "type", "value")
SELECT gen_random_uuid()::text, upper(item->>'code'), upper(item->>'code'), 'PERCENT', (item->>'percent')::numeric
FROM "booking_options", jsonb_array_elements("promoCodes") AS item
ON CONFLICT ("code") DO NOTHING;

-- Bookings made with one of them count as its uses, unless they were cancelled.
UPDATE "bookings" SET "couponId" = "coupons"."id", "holdsCoupon" = "bookings"."status" <> 'CANCELLED'
FROM "coupons" WHERE "coupons"."code" = upper("bookings"."promoCode");

UPDATE "coupons" SET "usedCount" = used.count
FROM (SELECT "couponId", count(*)::int AS count FROM "bookings" WHERE "holdsCoupon" GROUP BY "couponId") AS used
WHERE used."couponId" = "coupons"."id";

-- What a code took off, also one that has been removed since: the same sum as chargeLines in booking-ledger.ts.
UPDATE "bookings" SET "discount" = GREATEST(0, "rate" * "travelers" + (
  SELECT COALESCE(sum((item->>'price')::numeric * COALESCE((item->>'quantity')::int, CASE WHEN (item->>'perPerson')::boolean OR item->>'chargeBy' = 'PERSON' THEN "travelers" ELSE 1 END)), 0)
  FROM jsonb_array_elements("addOns") AS item
) - "total")
WHERE "promoCode" IS NOT NULL;
