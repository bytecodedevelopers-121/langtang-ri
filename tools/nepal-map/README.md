# Map of Nepal

Builds the trekking regions used by the website, the admin and the API. `regions.json` says which districts make up each region.
Where a district covers two trekking areas, or land that has nothing to do with one, `only` and `except` pick its municipalities.

```bash
npm install
npm run build   # downloads the boundaries the first time, then writes the files below
npm test        # known places, no lowland, no gaps or overlaps
```

| File | Used by |
| --- | --- |
| `frontend/src/features/regions/data/map-regions.ts` and `map-outline.ts` | Website |
| `admin/src/lib/nepalMap/map-regions.ts` | Admin |
| `backend/src/modules/package/map-regions.ts` | API |
| `areas.geojson` | The tests and the audit |

## Boundaries

Local units (municipalities, protected areas) of all 77 districts, with the border of May 2020, including Limpiyadhura, Kalapani and
Lipulekh. The build takes a fixed version of [nepal-geojson](https://github.com/manishacharya60/nepal-geojson), which its author
converted from the [National GeoPortal](https://nationalgeoportal.gov.np), and refuses a file with another checksum. That repository
has no licence. The UN's boundaries (HDX, COD-AB) still have the border from before 2020, so don't use them.

Corners are up to about 500 m apart on the map and 40 m in `areas.geojson`.

## Changing regions

- Never rename or remove a `slug` that packages use: they are saved with it, and it is the address of the region's page. Change `name` instead.
- Manaslu includes Nasho in Manang, for Larkya La and Bhimthang. Annapurna includes Annapurna in Myagdi, for Ghorepani and Poon Hill.
- Deploy the API before the website and the admin: an older API refuses the new regions.

## Checking packages

Lists packages whose pin is outside their saved region. It changes nothing, and a region may have been chosen on purpose.

```bash
psql "$DATABASE_URL" -qAt -f packages.sql | node audit.mjs
```
