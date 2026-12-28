-- AlterTable
ALTER TABLE "packages" ADD COLUMN     "mapLatitude" DOUBLE PRECISION,
ADD COLUMN     "mapLongitude" DOUBLE PRECISION,
ADD COLUMN     "mapRegion" TEXT;

-- A pin needs a region and both coordinates, or nothing at all.
ALTER TABLE "packages" ADD CONSTRAINT "packages_map_location_complete"
  CHECK (num_nonnulls("mapRegion", "mapLatitude", "mapLongitude") IN (0, 3));
