SELECT json_build_object('slug', slug, 'region', "mapRegion", 'latitude', "mapLatitude", 'longitude', "mapLongitude")
FROM packages WHERE "mapRegion" IS NOT NULL ORDER BY slug;
