-- Paid add-ons now belong to each package. A list that staff had saved is copied to every package, so the website keeps offering it.
-- AlterTable
ALTER TABLE "packages" ADD COLUMN "extras" JSONB NOT NULL DEFAULT '[]';

UPDATE "packages" SET "extras" = saved.list
FROM (
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', item->'id', 'name', item->'name', 'description', item->'description', 'price', item->'price',
      'chargeBy', CASE WHEN (item->>'perPerson')::boolean THEN 'PERSON' ELSE 'FLAT' END,
      'peoplePerRoom', 2, 'maxQuantity', NULL
    ) ORDER BY position
  ) AS list
  FROM "booking_options", jsonb_array_elements("addOns") WITH ORDINALITY AS entry(item, position)
) AS saved
WHERE saved.list IS NOT NULL;

-- AlterTable
ALTER TABLE "booking_options" DROP COLUMN "addOns";
