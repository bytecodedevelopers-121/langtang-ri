import { Prisma, PrismaClient } from '@prisma/client';

// `id` last so packages sharing a sort order never swap between pages.
const ORDER: Prisma.PackageOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

const BY_DATE = { orderBy: { startDate: 'asc' } } satisfies Prisma.Package$departuresArgs;

const PUBLIC_FIELDS = {
  id: true, slug: true, name: true, imageUrl: true, price: true, durationDays: true, seasons: true, isFeatured: true,
  mapRegion: true, mapLatitude: true, mapLongitude: true,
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

  findById(id: string) {
    return this.prisma.package.findUnique({ where: { id }, include: { ...LINKED, departures: BY_DATE } });
  }

  findPublicBySlug(where: Prisma.PackageWhereInput, departuresFrom: Date) {
    return this.prisma.package.findFirst({
      where,
      select: { ...PUBLIC_FIELDS, ...LINKED, details: true, route: true, departures: { ...BY_DATE, where: { startDate: { gte: departuresFrom } } } },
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

  /** Makes the saved departures match the list. A start date identifies a departure. */
  replaceDepartures(packageId: string, departures: { startDate: Date; price: number | null; spotsLeft: number }[]) {
    return this.prisma.$transaction([
      this.prisma.packageDeparture.deleteMany({ where: { packageId, startDate: { notIn: departures.map(({ startDate }) => startDate) } } }),
      ...departures.map(({ startDate, ...values }) =>
        this.prisma.packageDeparture.upsert({
          where: { packageId_startDate: { packageId, startDate } },
          create: { packageId, startDate, ...values },
          update: values,
        }),
      ),
    ]);
  }

  findMany(where: Prisma.PackageWhereInput, options: { skip: number; take: number }) {
    return this.prisma.package.findMany({ where, orderBy: ORDER, include: LINKED, omit: { details: true, route: true }, ...options });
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
