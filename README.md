# Langtang Ri

| Folder | What it is |
|---|---|
| `backend/` | API: Express, TypeScript, Prisma, PostgreSQL |
| `admin/` | Admin panel: React, Vite, Tailwind |
| `frontend/` | Public website: Next.js, Tailwind |
| `Designs/` | Exported designs for the public website |

## Run it locally

Needs Node 24 and Docker.

```bash
docker compose up -d            # database on localhost:5441

cd backend
cp .env.example .env            # then fill in the JWT secrets and SEED_ADMIN_PASSWORD
npm install
npx prisma migrate deploy
npm run db:seed                 # creates the first super admin, menus, destinations and activities
npm run dev                     # http://localhost:5000

cd ../admin
cp .env.example .env
npm install
npm run dev                     # http://localhost:5173

cd ../frontend
cp .env.example .env.local      # REVALIDATION_SECRET must match backend/.env
npm install
npm run dev                     # http://localhost:3000
```

## Checks

- `backend`: `npm run typecheck`, `npm run lint`, `npm test` (uses its own `langtang_ri_test` database)
- `admin`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`
- `frontend`: `npm run typecheck`, `npm run lint`, `npm test`, then `npm run build && npm run test:e2e`

## Website structure (`frontend/src`)

| Folder | What goes in it |
|---|---|
| `app/` | Pages, layout, sitemap, cache refresh route |
| `components/home/`, `components/about/`, `components/company-documents/`, `components/team/`, `components/testimonials/`, `components/destinations/`, `components/packages/`, `components/package-details/`, `components/booking/`, `components/blog/` | One file per section of that page |
| `components/sections/` | Sections shared by several pages, such as the page banner |
| `components/layout/`, `components/ui/` | Header and footer; shared building blocks |
| `features/<name>/` | Data for one subject: `api/` loads it, `types/` describes it, `data/` holds fixed or sample content |
| `config/` | Site name, addresses (`routes.ts`), default menu |
| `lib/`, `hooks/` | API client, environment, formatting; carousel logic |

Albums and the company timeline use sample data until the backend has those modules.
Packages and departures use sample data until the first real one is added in the admin.
The home page's map does the same until a package is given a "Place on the map" in the admin.
Its 14 regions are drawn, not editable: to change them, update `map-regions.ts` in `frontend`, `admin` and `backend`
(and `map-outline.ts` in `frontend`). `npm test` in `admin` fails if the copies differ.
Samples are wrapped in `sampleContent()`, which returns nothing when `NEXT_PUBLIC_APP_ENV=production`.
To connect a real module, replace the body of its `features/<name>/api/get-*.ts`.

Certificates and awards are managed in the admin under Documents & Awards. Anyone can open and save what is published there,
so cover signatures, personal photos and ID or tax numbers before uploading, and never commit a real certificate.

Team members and testimonials are managed in the admin under Team and Testimonials. Video testimonials are YouTube links.

Packages each belong to one destination and one activity, so add those first. Hiding a destination or activity hides its
packages too, and neither can be deleted while packages use it. Packages ticked "Feature" show on the home page and in
the footer; until any are ticked, the first twelve show.

A package's trip details, route map and dates have their own tabs in the admin once it is created. Parts left empty don't
show on its page. Upcoming dates also fill Fixed Departures on the home page. The booking page saves to
the `bookings` table and takes no payment online. Its add-ons, discounts and deposit are in `sample-booking-options.ts` (website)
and `booking-options.ts` (API): change both together, or bookings are refused. The page stays off the live site until those are real.

Bookings are handled in the admin under Bookings. Confirming one takes its places off the date, and cancelling or deleting it
gives them back. Staff record payments by hand and can make a PDF invoice. The traveller gets an email when the booking
arrives, and so do the addresses in `ENQUIRY_ADMIN_EMAILS`; both need the `SMTP_*` settings in `backend/.env`.
Roles need the booking and payment permissions, which `npm run db:seed` adds.

The admin dashboard shows new bookings, unread messages and upcoming departures, then visitor numbers once Google Analytics
is connected. Lists are put in order with "Change order". "View on website" links use `VITE_SITE_URL` in `admin/.env`.

Blog posts, their authors and categories are managed in the admin. Posts ticked "Feature" come first on the home page.
Main headings (Heading 1 or 2) make up the Blog Content box beside a post. Sample posts show until the first real one is published.

The footer's contact details come from these Global Settings keys in the admin: `address`, `email`, `phone`,
`opening_hours`, and the `https://` links `facebook`, `twitter`, `linkedin`, `whatsapp`, `instagram`, `youtube`, `tiktok`.
Until they are set, development shows the design's details and the live site leaves them out.

## Changing the brand

- Name and email: `admin/src/constants/COMPANY.ts`
- Logo: `admin/src/components/common/BrandMark.tsx` and `admin/public/favicon.svg`
- Colours: `admin/src/styles/index.css`
- Website: `frontend/src/config/site.ts`, `frontend/src/app/theme.css`, `frontend/public/images/logos/`

## Adding a module

Follow the checklist in `backend/CLAUDE.md`. In the admin, add the route (`src/router/index.tsx`),
path (`src/constants/PATHS.ts`) and menu item (`src/components/common/layout/sidebar/navConfig.ts`).
