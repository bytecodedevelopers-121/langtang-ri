import { Prisma } from '@prisma/client';
import { PackageRepository } from './package.repository';
import {
  EMPTY_PACKAGE_DETAILS,
  CreatePackageDtoType,
  DuplicatePackageDtoType,
  UpdatePackageDtoType,
  GetPackagesDtoType,
  GetPackagesAdminDtoType,
  UpdatePackageDetailsDtoType,
  PackageRouteDtoType,
  PackageDeparturesDtoType,
  PackageExtrasDtoType,
  PackageGroupPricesDtoType,
  PackageTripMapsDtoType,
  GroupPrice,
  PackageExtra,
  PackageWeather,
  TripMap,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { slugify } from '../../lib/slugify';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';
import { REDIRECTS_TAG } from '../redirect-manager/moved-page';

// Matches the tag in frontend/src/features/packages/api.
const REVALIDATE_TAG = 'packages';

interface StoredFields {
  price: Prisma.Decimal;
  mapRegion: string | null;
  mapLatitude: number | null;
  mapLongitude: number | null;
  weather: Prisma.JsonValue;
}

/** Prisma returns Decimal, which would reach the browser as text. The three map columns become one value. */
const toResponse = <T extends StoredFields>({ mapRegion: region, mapLatitude: latitude, mapLongitude: longitude, weather, ...item }: T) => ({
  ...item,
  price: item.price.toNumber(),
  // Only ever written through its DTO.
  weather: weather as PackageWeather | null,
  mapLocation: region !== null && latitude !== null && longitude !== null ? { region, latitude, longitude } : null,
});

/** The opposite, for saving. Leaving `mapLocation` or `weather` out leaves the saved one alone. */
const toColumns = <T extends Pick<UpdatePackageDtoType, 'mapLocation' | 'weather'>>({ mapLocation, weather, ...dto }: T) => ({
  ...dto,
  ...(weather !== undefined && { weather: weather ?? Prisma.DbNull }),
  ...(mapLocation !== undefined && {
    mapRegion: mapLocation?.region ?? null,
    mapLatitude: mapLocation?.latitude ?? null,
    mapLongitude: mapLocation?.longitude ?? null,
  }),
});

// Hiding a destination or an activity hides its packages too.
const VISIBLE = { isActive: true, destination: { isActive: true }, activity: { isActive: true } } satisfies Prisma.PackageWhereInput;

const MAX_UPCOMING_DEPARTURES = 300;

const toDateText = (date: Date) => date.toISOString().slice(0, 10);
/** A trip can be booked until the day before it leaves. */
const startOfTomorrow = () => new Date(toDateText(new Date(Date.now() + 86_400_000)));

/** Dates without a time, so no time zone can move them to another day. */
const toDeparture = ({ id, startDate, price, spotsLeft }: { id: string; startDate: Date; price: Prisma.Decimal | null; spotsLeft: number }) => ({
  id,
  startDate: toDateText(startDate),
  price: price?.toNumber() ?? null,
  spotsLeft,
});

/** Only ever written through their DTOs. */
const toLists = ({ groupPrices, extras, tripMaps }: { groupPrices: Prisma.JsonValue; extras: Prisma.JsonValue; tripMaps: Prisma.JsonValue }) => ({
  groupPrices: groupPrices as GroupPrice[],
  extras: extras as PackageExtra[],
  tripMaps: tripMaps as TripMap[],
});

const addressTaken = () => new ApiError(409, 'Another package already has this address. Choose a different one.');

/** The database refuses a destination or activity that doesn't exist, and an address that is taken; say so in plain words. */
async function withKnownLinks<T>(save: () => Promise<T>): Promise<T> {
  try {
    return await save();
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw addressTaken();
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
      throw new ApiError(400, 'That destination or activity no longer exists. Choose another one.');
    }
    throw err;
  }
}

export class PackageService {
  constructor(private repository: PackageRepository) {}

  async create({ overview, ...dto }: CreatePackageDtoType) {
    const slug = await this.newSlug(dto.name);
    const sortOrder = dto.sortOrder ?? (await this.repository.nextSortOrder());
    const created = await withKnownLinks(() => this.repository.create({ ...toColumns(dto), ...(overview && { details: { ...EMPTY_PACKAGE_DETAILS, overview } }), slug, sortOrder }));
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return toResponse(created);
  }

  /** Copies everything but the dates, and the title and description for search engines, which no two pages should share. The copy starts hidden and not featured, its weather included, so it can be finished first. */
  async duplicate(id: string, { name }: DuplicatePackageDtoType) {
    const source = await this.repository.findById(id);
    if (!source) throw new ApiError(404, 'Package not found');
    const { imageUrl, imageAlt, price, durationDays, seasons, destinationId, activityId, mapRegion, mapLatitude, mapLongitude, details, route } = source;
    const { groupPrices, extras, tripMaps } = toLists(source);
    const { weather } = toResponse(source);
    const slug = await this.newSlug(name);
    const created = await withKnownLinks(async () =>
      this.repository.create({
        name, slug, imageUrl, imageAlt, price, durationDays, seasons, destinationId, activityId, mapRegion, mapLatitude, mapLongitude, groupPrices, extras, tripMaps,
        details: details ?? undefined,
        route: route ?? undefined,
        weather: weather ? { ...weather, showOnHome: false } : undefined,
        isActive: false,
        sortOrder: await this.repository.nextSortOrder(),
      }),
    );
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return toResponse(created);
  }

  /** The page address. It stays the same if the package is renamed, and is changed on its own in `update`. */
  private async newSlug(name: string) {
    const slug = slugify(name);
    if (!slug) throw new ApiError(400, 'The name needs at least one letter (A-Z) or number');
    if (await this.repository.slugExists(slug)) throw new ApiError(409, 'There is already a package with this name');
    return slug;
  }

  async findAllPublic(dto: GetPackagesDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const [items, total] = await Promise.all([
      this.repository.findManyPublic(VISIBLE, { skip, take }),
      this.repository.count(VISIBLE),
    ]);
    return PaginationDto.create({ items: items.map(toResponse), page, perPage, total });
  }

  async findAllAdmin(dto: GetPackagesAdminDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.PackageWhereInput = {
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.destinationId ? { destinationId: dto.destinationId } : {}),
      ...(dto.activityId ? { activityId: dto.activityId } : {}),
      ...(dto.search ? { name: { contains: dto.search, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await Promise.all([
      this.repository.findMany(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items: items.map(toResponse), page, perPage, total });
  }

  async findById(id: string) {
    const found = await this.repository.findById(id);
    if (!found) throw new ApiError(404, 'Package not found');
    const travelers = await this.repository.countTravelers(id);
    const departures = found.departures.map((departure) => {
      const onThisDate = travelers.filter(({ startDate }) => startDate.getTime() === departure.startDate.getTime());
      return {
        ...toDeparture(departure),
        booked: onThisDate.reduce((sum, { booked }) => sum + booked, 0),
        waiting: onThisDate.reduce((sum, { waiting }) => sum + waiting, 0),
      };
    });
    return { ...toResponse(found), ...toLists(found), departures };
  }

  /**
   * One package with everything its own page shows. Departures without a price of their own get the package's;
   * `hasOwnPrice` tells them apart, because an own price is used instead of the group prices.
   */
  async findBySlugPublic(slug: string) {
    const found = await this.repository.findPublicBySlug({ slug, ...VISIBLE }, startOfTomorrow());
    if (!found) throw new ApiError(404, 'Package not found');
    const item = toResponse(found);
    return {
      ...item,
      ...toLists(found),
      departures: found.departures.map(toDeparture).map((departure) => ({ ...departure, price: departure.price ?? item.price, hasOwnPrice: departure.price !== null })),
    };
  }

  async findUpcomingDepartures() {
    const departures = await this.repository.findDepartures({ startDate: { gte: startOfTomorrow() }, package: VISIBLE }, MAX_UPCOMING_DEPARTURES);
    return departures.map((departure) => ({
      ...toDeparture(departure),
      price: (departure.price ?? departure.package.price).toNumber(),
      package: { slug: departure.package.slug, name: departure.package.name, durationDays: departure.package.durationDays },
    }));
  }

  async updateDetails(id: string, details: UpdatePackageDetailsDtoType) {
    await this.findById(id);
    await this.repository.mergeDetails(id, details, EMPTY_PACKAGE_DETAILS);
    return this.published(id);
  }

  async updateRoute(id: string, route: PackageRouteDtoType) {
    await this.repository.update(id, { route });
    return this.published(id);
  }

  async updateGroupPrices(id: string, { groupPrices }: PackageGroupPricesDtoType) {
    await this.repository.update(id, { groupPrices });
    return this.published(id);
  }

  async updateExtras(id: string, { extras }: PackageExtrasDtoType) {
    await this.repository.update(id, { extras });
    return this.published(id);
  }

  async updateTripMaps(id: string, { tripMaps }: PackageTripMapsDtoType) {
    await this.repository.update(id, { tripMaps });
    return this.published(id);
  }

  async replaceDepartures(id: string, { departures, departuresIntro }: PackageDeparturesDtoType) {
    await this.findById(id);
    await this.repository.replaceDepartures(
      id,
      departures.map((departure) => ({ ...departure, startDate: new Date(departure.startDate) })),
      departuresIntro === undefined ? undefined : { patch: { departuresIntro }, empty: EMPTY_PACKAGE_DETAILS },
    );
    return this.published(id);
  }

  private async published(id: string) {
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return this.findById(id);
  }

  async update(id: string, dto: UpdatePackageDtoType) {
    const { slug: from } = await this.findById(id);
    const to = dto.slug ?? from;
    if (to !== from && (await this.repository.slugExists(to))) throw addressTaken();
    const updated = await withKnownLinks(() => (to === from ? this.repository.update(id, toColumns(dto)) : this.repository.move(id, toColumns(dto), from, to)));
    void revalidateFrontendTags(to === from ? [REVALIDATE_TAG] : [REVALIDATE_TAG, REDIRECTS_TAG]);
    return toResponse(updated);
  }

  async reorder(ids: string[]) {
    await this.repository.reorder(ids);
    void revalidateFrontendTags([REVALIDATE_TAG]);
  }

  async remove(id: string) {
    await this.findById(id);
    await this.repository.delete(id);
    void revalidateFrontendTags([REVALIDATE_TAG]);
  }
}
