-- AlterTable
ALTER TABLE "packages" ADD COLUMN     "groupPrices" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "tripMaps" JSONB NOT NULL DEFAULT '[]';

-- The single map picture in the details becomes the first trip map.
UPDATE "packages"
SET "tripMaps" = jsonb_build_array(jsonb_build_object('title', "name", 'imageUrl', "details"->>'mapImageUrl', 'description', ''))
WHERE COALESCE("details"->>'mapImageUrl', '') <> '';

UPDATE "packages" SET "details" = "details" - 'mapImageUrl' WHERE "details" ? 'mapImageUrl';
