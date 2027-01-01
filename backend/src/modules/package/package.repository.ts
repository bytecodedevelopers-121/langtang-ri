import { Prisma, PrismaClient } from '@prisma/client';
import { ApiError } from '../../common/exceptions/api-error';
import { redirectMovedPage } from '../redirect-manager/moved-page';

// `id` last so packages sharing a sort order never swap between pages.
const ORDER: Prisma.PackageOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

const BY_DATE = { orderBy: { startDate: 'asc' } } satisfies Prisma.Package$departuresArgs;

const PUBLIC_FIELDS = {
  id: true, slug: true, name: true, imageUrl: true, price: true, durationDays: true, seasons: true, isFeatured: true,
  mapRegion: true, mapLatitude: true, mapLongitude: true, weather: true, metaTitle: true, metaDescription: true, imageAlt: true,
} satisfies Prisma.PackageSelect;

const LINKED = {
  destination: { select: { slug: true, name: true } },
  activity: { select: { slug: true, name: true } },
} satisfies Prisma.PackageInclude;

export class PackageRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.PackageUncheckedCreateInput) {
    return this.prisma.package.create({ data, include: LINKED });
  }

  update(id: string, data: Prisma.PackageUncheckedUpdateInput) {
    return this.prisma.package.update({ where: { id }, data, include: LINKED });
  }

  /** Like `update`, for a change of address: links to the old one keep working. */
  move(id: string, data: Prisma.PackageUncheckedUpdateInput, from: string, to: string) {
    return this.prisma.$transaction(async (tx) => {
      const moved = await tx.package.update({ where: { id }, data, include: LINKED });
      await redirectMovedPage(tx, `/packages/${from}`, `/packages/${to}`);
      return moved;
    });
  }

  findById(id: string) {
    return this.prisma.package.findUnique({ where: { id }, include: { ...LINKED, departures: BY_DATE } });
  }

  /** Travellers on this package's group departures, for each start date: with a place held for them, and how many of those still wait for an answer. */
  async countTravelers(packageId: string) {
    const groups = await this.prisma.booking.groupBy({
      by: ['startDate', 'status'],
      where: { packageId, isGroupDate: true, status: { not: 'CANCELLED' } },
      _sum: { travelers: true, placesHeld: true },
    });
    return groups.map(({ startDate, status, _sum }) => ({ startDate, booked: _sum.placesHeld ?? 0, waiting: status === 'NEW' ? (_sum.travelers ?? 0) : 0 }));
  }

  findPublicBySlug(where: Prisma.PackageWhereInput, departuresFrom: Date) {
    return this.prisma.package.findFirst({
      where,
      select: { ...PUBLIC_FIELDS, ...LINKED, details: true, route: true, groupPrices: true, extras: true, tripMaps: true, departures: { ...BY_DATE, where: { startDate: { gte: departuresFrom } } } },
    });
  }

  findDepartures(where: Prisma.PackageDepartureWhereInput, take: number) {
    return this.prisma.packageDeparture.findMany({
      where,
      take,
      orderBy: [{ startDate: 'asc' }, { id: 'asc' }],
      include: { package: { select: { slug: true, name: true, price: true, durationDays: true } } },
    });
  }

  /** Changes only the parts of the details in `patch`. `empty` fills in the rest for a package that has none yet. */
  mergeDetails(id: string, patch: Prisma.InputJsonObject, empty: Prisma.InputJsonObject) {
    return this.prisma.$transaction((tx) => this.mergeDetailsIn(tx, id, patch, empty));
  }

  /** The row is locked first, so that two parts saved at the same moment are both kept. */
  private async mergeDetailsIn(tx: Prisma.TransactionClient, id: string, patch: Prisma.InputJsonObject, empty: Prisma.InputJsonObject) {
    await tx.$queryRaw`SELECT id FROM packages WHERE id = ${id} FOR UPDATE`;
    const { details } = await tx.package.findUniqueOrThrow({ where: { id }, select: { details: true } });
    await tx.package.update({ where: { id }, data: { details: { ...empty, ...(details as Prisma.InputJsonObject | null), ...patch } } });
  }

  /**
   * Makes the saved departures match the list. A start date identifies a departure. `details` is saved with them, or not at all.
   * With `savedSpotsLeft`, the number staff started from, only their change is applied: places booked meanwhile stay taken.
   */
  replaceDepartures(
    packageId: string,
    departures: { startDate: Date; price: number | null; spotsLeft: number; savedSpotsLeft?: number }[],
    details?: { patch: Prisma.InputJsonObject; empty: Prisma.InputJsonObject },
  ) {
    return this.prisma.$transaction(async (tx) => {
      if (details) await this.mergeDetailsIn(tx, packageId, details.patch, details.empty);
      await tx.packageDeparture.deleteMany({ where: { packageId, startDate: { notIn: departures.map(({ startDate }) => startDate) } } });
      for (const { startDate, savedSpotsLeft, ...values } of departures) {
        if (savedSpotsLeft !== undefined) {
          const change = values.spotsLeft - savedSpotsLeft;
          const where = { packageId, startDate };
          const { count } = await tx.packageDeparture.updateMany({ where: { ...where, spotsLeft: { gte: -change } }, data: { price: values.price, spotsLeft: { increment: change } } });
          if (count > 0) continue;
          if (await tx.packageDeparture.count({ where })) {
            throw new ApiError(409, `Some places on ${startDate.toISOString().slice(0, 10)} have just been booked, so there are too few left to take away. Refresh to see the latest.`);
          }
        }
        await tx.packageDeparture.upsert({
          where: { packageId_startDate: { packageId, startDate } },
          create: { packageId, startDate, ...values },
          update: values,
        });
      }
    }, { timeout: 20_000 });
  }

  findMany(where: Prisma.PackageWhereInput, options: { skip: number; take: number }) {
    return this.prisma.package.findMany({ where, orderBy: ORDER, include: LINKED, omit: { details: true, route: true, groupPrices: true, extras: true, tripMaps: true }, ...options });
  }

  findManyPublic(where: Prisma.PackageWhereInput, options: { skip: number; take: number }) {
    return this.prisma.package.findMany({
      where,
      orderBy: ORDER,
      select: { ...PUBLIC_FIELDS, ...LINKED },
      ...options,
    });
  }

  /** New ones go last. */
  async nextSortOrder() {
    const { _max } = await this.prisma.package.aggregate({ _max: { sortOrder: true } });
    return (_max.sortOrder ?? 0) + 1;
  }

  reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.package.updateMany({ where: { id }, data: { sortOrder: index + 1 } })));
  }

  count(where: Prisma.PackageWhereInput) {
    return this.prisma.package.count({ where });
  }

  async slugExists(slug: string) {
    return (await this.prisma.package.count({ where: { slug } })) > 0;
  }

  delete(id: string) {
    return this.prisma.package.delete({ where: { id } });
  }
}
