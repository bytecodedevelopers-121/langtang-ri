import { Prisma } from '@prisma/client';
import { PackageRepository } from './package.repository';
import {
  CreatePackageDtoType,
  UpdatePackageDtoType,
  GetPackagesDtoType,
  GetPackagesAdminDtoType,
  PackageDetailsDtoType,
  PackageRouteDtoType,
  PackageDeparturesDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { slugify } from '../../lib/slugify';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Matches the tag in frontend/src/features/packages/api.
const REVALIDATE_TAG = 'packages';

interface StoredFields {
  price: Prisma.Decimal;
  mapRegion: string | null;
  mapLatitude: number | null;
  mapLongitude: number | null;
}

/** Prisma returns Decimal, which would reach the browser as text. The three map columns become one value. */
const toResponse = <T extends StoredFields>({ mapRegion: region, mapLatitude: latitude, mapLongitude: longitude, ...item }: T) => ({
  ...item,
  price: item.price.toNumber(),
  mapLocation: region !== null && latitude !== null && longitude !== null ? { region, latitude, longitude } : null,
});

/** The opposite, for saving. Leaving `mapLocation` out leaves the saved one alone. */
const toColumns = <T extends Pick<UpdatePackageDtoType, 'mapLocation'>>({ mapLocation, ...dto }: T) => ({
  ...dto,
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
const startOfToday = () => new Date(toDateText(new Date()));

/** Dates without a time, so no time zone can move them to another day. */
const toDeparture = ({ id, startDate, price, spotsLeft }: { id: string; startDate: Date; price: Prisma.Decimal | null; spotsLeft: number }) => ({
  id,
  startDate: toDateText(startDate),
  price: price?.toNumber() ?? null,
  spotsLeft,
});

/** The database refuses a destination or activity that doesn't exist; say so in plain words. */
async function withKnownLinks<T>(save: () => Promise<T>): Promise<T> {
  try {
    return await save();
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
      throw new ApiError(400, 'That destination or activity no longer exists. Choose another one.');
    }
    throw err;
  }
}

export class PackageService {
  constructor(private repository: PackageRepository) {}

  async create(dto: CreatePackageDtoType) {
    // The page address. It stays the same if the package is renamed, so links keep working.
    const slug = slugify(dto.name);
    if (!slug) throw new ApiError(400, 'The name needs at least one letter (A-Z) or number');
    if (await this.repository.slugExists(slug)) throw new ApiError(409, 'There is already a package with this name');
    const sortOrder = dto.sortOrder ?? (await this.repository.nextSortOrder());
    const created = await withKnownLinks(() => this.repository.create({ ...toColumns(dto), slug, sortOrder }));
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return toResponse(created);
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
    return { ...toResponse(found), departures: found.departures.map(toDeparture) };
  }

  /** One package with everything its own page shows. Departures without a price of their own get the package's. */
  async findBySlugPublic(slug: string) {
    const found = await this.repository.findPublicBySlug({ slug, ...VISIBLE }, startOfToday());
    if (!found) throw new ApiError(404, 'Package not found');
    const item = toResponse(found);
    return { ...item, departures: found.departures.map(toDeparture).map((departure) => ({ ...departure, price: departure.price ?? item.price })) };
  }

  async findUpcomingDepartures() {
    const departures = await this.repository.findDepartures({ startDate: { gte: startOfToday() }, package: VISIBLE }, MAX_UPCOMING_DEPARTURES);
    return departures.map((departure) => ({
      ...toDeparture(departure),
      price: (departure.price ?? departure.package.price).toNumber(),
      package: { slug: departure.package.slug, name: departure.package.name, durationDays: departure.package.durationDays },
    }));
  }

  async updateDetails(id: string, details: PackageDetailsDtoType) {
    await this.repository.update(id, { details });
    return this.published(id);
  }

  async updateRoute(id: string, route: PackageRouteDtoType) {
    await this.repository.update(id, { route });
    return this.published(id);
  }

  async replaceDepartures(id: string, { departures }: PackageDeparturesDtoType) {
    await this.findById(id);
    await this.repository.replaceDepartures(id, departures.map((departure) => ({ ...departure, startDate: new Date(departure.startDate) })));
    return this.published(id);
  }

  private async published(id: string) {
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return this.findById(id);
  }

  async update(id: string, dto: UpdatePackageDtoType) {
    await this.findById(id);
    const updated = await withKnownLinks(() => this.repository.update(id, toColumns(dto)));
    void revalidateFrontendTags([REVALIDATE_TAG]);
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
