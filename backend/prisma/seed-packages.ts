import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import prisma from './client';
import { FilesService } from '../src/modules/files/files.service';
import { MediaRepository } from '../src/modules/media/media.repository';
import { MediaService } from '../src/modules/media/media.service';
import { CreatePackageDto, EMPTY_PACKAGE_DETAILS, PackageDeparturesDto, PackageDetailsDto, PackageExtrasDto, PackageGroupPricesDto, PackageRouteDto } from '../src/modules/package/dto';
import { slugify } from '../src/lib/slugify';
import { SAMPLE_PACKAGES, type SamplePackage } from './package-samples';

const media = new MediaService(new MediaRepository(prisma), new FilesService());

const PHOTOS = path.resolve(__dirname, '../../frontend/public/images');
/** Saved in each package, so it must be the address that visitors reach the API at. */
const FILE_BASE_URL = (process.env.API_PUBLIC_URL?.trim() || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, '');
const DAY_MS = 86_400_000;
/** Nobody can join a trip that starts tomorrow. */
const NOTICE_DAYS = 14;

const uploaded = new Map<string, string>();

/** Puts a photo in the media library, once per run, and returns its address. */
async function photoUrl(file: string): Promise<string> {
  const known = uploaded.get(file);
  if (known) return known;
  const { fullPath } = await media.uploadAndCreate(await fs.readFile(path.join(PHOTOS, file)), path.basename(file), 'image/webp', undefined, 'packages');
  const url = `${FILE_BASE_URL}/files/public/${fullPath}`;
  uploaded.set(file, url);
  return url;
}

function nextOccurrence(month: number, day: number): string {
  const earliest = Date.now() + NOTICE_DAYS * DAY_MS;
  const year = new Date(earliest).getUTCFullYear();
  const thisYear = Date.UTC(year, month - 1, day);
  return new Date(thisYear >= earliest ? thisYear : Date.UTC(year + 1, month - 1, day)).toISOString().slice(0, 10);
}

async function seedPackage(sample: SamplePackage, sortOrder: number) {
  const slug = slugify(sample.basics.name);
  // Never touch an existing package: it may have been edited in the admin.
  if (await prisma.package.findUnique({ where: { slug } })) return console.log(`⏭️  Already exists: ${sample.basics.name}`);

  const [destination, activity] = await Promise.all([
    prisma.destination.findUnique({ where: { slug: sample.destination } }),
    prisma.activity.findUnique({ where: { slug: sample.activity } }),
  ]);
  if (!destination || !activity) throw new Error(`"${sample.destination}" or "${sample.activity}" is missing. Run \`npm run db:seed\` first.`);

  const stops = [];
  for (const { photo, ...stop } of sample.route.stops) {
    stops.push({ ...stop, stay: { ...stop.stay, photos: photo ? [{ url: await photoUrl(photo.file), caption: photo.caption }] : [] } });
  }

  // The same checks as the API, so that each package can be saved again in the admin.
  const { mapLocation, weather, ...basics } = CreatePackageDto.omit({ overview: true }).parse({
    ...sample.basics,
    imageUrl: await photoUrl(sample.photo),
    destinationId: destination.id,
    activityId: activity.id,
    isActive: true,
    sortOrder,
  });
  const addOns = await prisma.package.findMany({ where: { slug: { in: sample.addOns?.slugs ?? [] } }, select: { id: true } });
  const details = PackageDetailsDto.parse({ ...EMPTY_PACKAGE_DETAILS, ...sample.details, addOns: { intro: sample.addOns?.intro ?? '', packageIds: addOns.map(({ id }) => id) } });
  const route = PackageRouteDto.parse({ ...sample.route, stops });
  const { extras } = PackageExtrasDto.parse({ extras: sample.extras ?? [] });
  const { groupPrices } = PackageGroupPricesDto.parse({
    groupPrices: sample.groupPrices.map(([minPeople, maxPeople, price]) => ({ minPeople, maxPeople, price, offerPrice: null })),
  });
  const { departures } = PackageDeparturesDto.parse({
    departures: sample.departures.map(([month, day, spotsLeft, price]) => ({ startDate: nextOccurrence(month, day), spotsLeft, price: price ?? null })),
  });
  if (details.itinerary.length !== basics.durationDays) throw new Error(`${basics.name}: the itinerary has ${details.itinerary.length} days, not ${basics.durationDays}`);

  await prisma.package.create({
    data: {
      ...basics,
      ...sample.seo,
      slug,
      mapRegion: mapLocation?.region,
      mapLatitude: mapLocation?.latitude,
      mapLongitude: mapLocation?.longitude,
      weather: weather ?? undefined,
      details,
      route,
      groupPrices,
      extras,
      departures: { create: departures.map((departure) => ({ ...departure, startDate: new Date(departure.startDate) })) },
    },
  });
  console.log(`✅ ${basics.name}`);
}

/** Adds the sample packages that are missing. */
export async function seedSamplePackages() {
  // The prices, dates and places left are examples, and must not be offered to real customers.
  if (process.env.NODE_ENV === 'production') {
    if (process.env.SEED_SAMPLE_PACKAGES !== 'true') return console.log('⏭️  No sample packages in production. For a test site, set SEED_SAMPLE_PACKAGES=true');
    if (!process.env.API_PUBLIC_URL?.trim()) throw new Error('Set API_PUBLIC_URL, or the photos of the sample packages will point to localhost');
  }

  const { _max } = await prisma.package.aggregate({ _max: { sortOrder: true } });
  let sortOrder = _max.sortOrder ?? 0;
  for (const sample of SAMPLE_PACKAGES) await seedPackage(sample, ++sortOrder);
  // The running API sends this to the website within a minute.
  if (process.env.REVALIDATION_SECRET) await prisma.cacheRefresh.create({ data: { tags: ['packages'], paths: [] } });
}

// `npm run db:seed:packages`. The main seed calls the function above instead.
if (require.main === module) {
  seedSamplePackages()
    .catch((error) => {
      console.error('❌ Seed failed:', error);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
