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
npm run db:seed                 # creates the first super admin, menus, destinations, activities and six sample packages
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

`db:seed` adds the sample packages (Ghorepani Poon Hill and five others) only while there are no packages; `npm run db:seed:packages` adds
the missing ones at any time. With `NODE_ENV=production` both skip them unless `SEED_SAMPLE_PACKAGES=true`, which is for a test site only and needs
`API_PUBLIC_URL`. The photos are copied from `frontend/public/images` into `backend/uploads`, so run the seed where the API keeps its uploads.

The first 24 migrations were merged into `20270101130000_baseline`. A database made before that keeps its data, but needs this once, in `backend`,
after `git pull` and with all 24 applied:

```bash
echo 'DELETE FROM "_prisma_migrations";' | npx prisma db execute --stdin
npx prisma migrate resolve --applied 20270101130000_baseline
```

## Checks

- `backend`: `npm run typecheck`, `npm run lint`, `npm test` (uses its own `langtang_ri_test` database)
- `admin`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`
- `frontend`: `npm run typecheck`, `npm run lint`, `npm test`, then `npm run build && npm run test:e2e`

## Website structure (`frontend/src`)

| Folder | What goes in it |
|---|---|
| `app/` | Pages, layout, sitemap, cache refresh route |
| `components/home/`, `components/about/`, `components/company-documents/`, `components/team/`, `components/testimonials/`, `components/destinations/`, `components/packages/`, `components/package-details/`, `components/booking/`, `components/blog/`, `components/contact/`, `components/custom-trip/`, `components/upload-images/`, `components/content-page/`, `components/permits/`, `components/vehicles/` | One file per section of that page |
| `components/sections/` | Sections shared by several pages, such as the page banner |
| `components/forms/` | Fields, phone number, submit button and the "sent" message, shared by all forms |
| `components/layout/`, `components/ui/` | Header and footer; shared building blocks |
| `features/<name>/` | Data for one subject: `api/` loads it, `types/` describes it, `data/` holds fixed or sample content |
| `config/` | Site name, addresses (`routes.ts`), default menu |
| `lib/`, `hooks/` | API client, environment, formatting; carousel logic |

The company timeline uses sample data until the backend has that module. Albums do until the first one is published.
Packages and departures use sample data until the first real one is added in the admin.
The home page's map does the same until a package is given a "Place on the map" in the admin.
Its 14 regions are drawn, not editable: to change them, update `map-regions.ts` in `frontend`, `admin` and `backend`
(and `map-outline.ts` in `frontend`). `npm test` in `admin` fails if the copies differ.
Samples are wrapped in `sampleContent()`, which returns nothing when `NEXT_PUBLIC_APP_ENV=production`.
To connect a real module, replace the body of its `features/<name>/api/get-*.ts`.

Certificates and awards are managed in the admin under Documents & Awards. Anyone can open and save what is published there,
so cover signatures, personal photos and ID or tax numbers before uploading, and never commit a real certificate.

Team members and testimonials are managed in the admin under Team and Testimonials. Video testimonials are YouTube links.

A package's SEO tab sets its page address, title, description and photo description. Left empty, the website uses the
name and the start of the overview. Changing the address of a package or a blog post adds a redirect from the old one.
**Redirects** in the admin lead any address without a page to another one; a page that exists always shows itself
(`frontend/src/lib/seo/redirect-or-not-found.ts`). While the API can't be reached, the live site answers such an address
with an error instead of "not found", so that search engines don't drop a page.

**SEO** in the admin has the title and description of every page without an editor of its own: the lists, forms, destinations
and regions. Their standard texts are in `frontend/src/config/page-seo.ts`, with a copy in the admin that must stay the same.
For Google, add two text settings under Global Settings: `google_analytics_id` (starts with `G-`; counts visits on the live
site only, and only of visitors who accept the cookie notice that then appears) and `google_site_verification` (the code, or the whole tag, from Search Console).

The regions on the map of Nepal, and which districts belong to each, are set in `tools/nepal-map/regions.json`. The shapes in the
website and the admin and the list in the API are generated from it, so never edit those: see `tools/nepal-map/README.md`.

A region's page (`/regions/langtang`) shows the packages placed in that region on the map. Regions without packages are left
out of the list and the sitemap.

Packages each belong to one destination and one activity, so add those first. Hiding a destination or activity hides its
packages too, and neither can be deleted while packages use it. Packages ticked "Feature" show on the home page and in
the footer; until any are ticked, the first twelve show.

A package's Weather part, under Maps & weather, names one place on the trip. Ticked "Show on the home page", it comes first in the home page's
Weather Updates; the rest are a changing choice of the places in `frontend/src/features/weather/data/places.ts`.

New packages start hidden, and a checklist shows what is missing before you switch them on. A package's overview, itinerary, what's included, route map, trip maps, weather, group price, departures, useful information and SEO are edited in the admin once it is created, related ones together in one tab. Parts left empty don't
show on its page. Its Bookings tab lists its own bookings. There and under Bookings, group departures and private trips are listed apart; opening a booking shows its payments, where staff record money received. **Duplicate** starts a new package from an existing one, with everything but its departures and its SEO title and description. Under Included & add-ons, Add-on trips links up to six other packages below an introduction; their photo, name, length and address come from each package, and so does the short description (its headline, then its SEO description) unless one is written there. Upcoming dates also fill Fixed Departures on the home page. The booking page saves to
the `bookings` table and takes no payment online. 

Trip prices, also those for groups, and paid add-ons are set in each package. Add-ons are under Included & add-ons, and are charged for each traveller, for each room or once, if need be up to a limit. Deposits, card fee and largest group are set in the admin under Booking Options, and
changes show on the website as soon as they are saved. Booking starts closed, with the design's example prices: check them, then
tick "Take bookings on the website". While it is closed, the live site's Book Now buttons lead to the contact page. The API works
out every price again when a booking arrives and refuses one that differs from what the traveller saw, so keep the sums in
`booking-quote.ts` (API) and `quote.ts` (website) the same. The website never receives the promo codes, only what a typed one takes off.

Promo codes are set in the admin under Coupons. The booking page asks for one only while there is a coupon that is on and hasn't ended. Each takes off a percentage or an amount, at most half the price, and can have a
minimum, first and last day (in Nepal time), packages, and a limit on its uses, in all and for each email address. A booking counts as a use as soon as it is made,
in the same transaction as its places; cancelling or deleting it gives the use back. Reopening it takes the use again, even over the limit. A coupon with bookings can only be turned off.

Bookings are handled in the admin under Bookings. A booking on a group departure takes its places as soon as it is made, and cancelling or deleting it
gives them back. Private trips take none. Staff record payments by hand and can make a PDF invoice. The traveller gets an email when the booking
arrives, and so do the addresses in `ENQUIRY_ADMIN_EMAILS`; both need the `SMTP_*` settings in `backend/.env`.
Roles need the booking, booking options, coupon and payment permissions, which `npm run db:seed` adds.

The logos under "We are associated with" are in the admin under Pages, Home, Associations. The footer shows the ones marked for it on every page.

The contact and custom trip forms both arrive in the admin under Contact Messages, where they can be filtered by type.
Travellers send photo albums from `/upload-images`. They wait in the admin under Trek Albums, and show on the home page once published.
All three forms alert the addresses in `ENQUIRY_ADMIN_EMAILS`. 

These forms and the booking form have a captcha, Cloudflare Turnstile. On the live site, create a widget for its address at
[dash.cloudflare.com](https://dash.cloudflare.com) and set both keys: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` for the website, before building it, and
`TURNSTILE_SECRET_KEY` in `backend/.env`. With only the secret set, the API refuses every form. With neither, there is no captcha, and the
live API says so when it starts.

Mistakes in a form are explained under each field (`CheckedForm` and `field-problem.ts` in the website). The API checks everything again.

The terms, privacy policy and travel insurance pages are written in the admin under Pages, with the addresses
`terms-and-conditions`, `privacy-policy` and `travel-insurance`. Until one is published, development shows a draft and the live site a 404.

### Page editor

The home page, About Us, Managing Director, Permits & Costs and Exclusive Vehicles (their texts, photos, lists such as questions or milestones, the order of their sections, and
their titles in Google) are edited in the admin under Website > Pages. Changes are saved as a draft and shown in a live preview; visitors see them after Publish. Every
publish is kept under History. The permissions are `read:website`, `update:website` (drafts) and `publish:website`.
Each page's first texts are in its `*-content.ts`, with one copy in `frontend` and one in `backend`; `npm test` in `frontend` fails if they differ.
To add a field: `*-content.ts` (both), `*-schema.ts` in `backend`, `*.types.ts` in `frontend`, and `pageForms.ts` in `admin`.
To add a page, also list it in `PAGES` (`backend`), `originals` (or `unapproved`) and `previewPaths` (`frontend`), and `navConfig.ts` (`admin`).
The timeline on About Us starts empty: the live site leaves it out until real milestones are added, and development shows samples.

The preview is the website itself in a frame. Set `ADMIN_URL` in the website's settings to the admin's address before building it. On the
live site both must use https and share a domain, such as `www.example.com` and `admin.example.com`, or some browsers block the preview.

### How edits reach the website

Each edit in the admin stores a request in the `cache_refreshes` table, and the API sends it to the website's `/api/revalidate`.
It is tried again until the website confirms, also after a restart, and repeated once 10 seconds later to catch pages that were
being loaded at that moment. The page editor shows the state, and has a button that refreshes the whole website. This needs the same
`REVALIDATION_SECRET` in `backend/.env` and the website's settings, and the website's address in `PUBLIC_SITE_URL`. Without it, edits
take up to 5 minutes. Building the live website needs the API to be running, so that it never goes out with the original texts.

### Texts with formatting

Longer texts use `RichTextField` in the admin (bold, lists, links). Blog posts and pages use `RichTextEditor`, which also has headings, pictures
and tables. The website cleans both before showing them, with `lib/content/rich-text.ts` and `lib/content/article-html.ts`.

Permits & Costs and Exclusive Vehicles start with text from the design that nobody has confirmed (`checkFirst` in `PAGES`). The live site
shows a 404 for them until they are published in the admin, which refuses the stock photos of vehicles. Permit fees change often, so check them every season.

The admin dashboard shows new bookings, unread messages and upcoming departures, then visitor numbers once Google Analytics
is connected. Lists are put in order with "Change order". "View on website" links use `VITE_SITE_URL` in `admin/.env`.

Blog posts, their authors and categories are managed in the admin. Posts ticked "Feature" come first on the home page.
Main headings (Heading 1 or 2) make up the Blog Content box beside a post. Sample posts show until the first real one is published.

The footer's contact details come from these Global Settings keys in the admin: `address`, `email`, `phone`,
`opening_hours`, and the `https://` links `facebook`, `twitter`, `linkedin`, `whatsapp`, `instagram`, `youtube`, `tiktok`.
The contact page's map shows `map_place`: coordinates such as `27.7172,85.3240`, or a place name that Google Maps finds.
Until they are set, development shows the design's details and the live site leaves them out.

## Changing the brand

- Name and email: `admin/src/constants/COMPANY.ts`
- Logo: `admin/src/components/common/BrandMark.tsx` and `admin/public/favicon.svg`
- Colours: `admin/src/styles/index.css`
- Website: `frontend/src/config/site.ts`, `frontend/src/app/theme.css`, `frontend/public/images/logos/`

## Adding a module

Follow the checklist in `backend/CLAUDE.md`. In the admin, add the route (`src/router/index.tsx`),
path (`src/constants/PATHS.ts`) and menu item (`src/components/common/layout/sidebar/navConfig.ts`).
