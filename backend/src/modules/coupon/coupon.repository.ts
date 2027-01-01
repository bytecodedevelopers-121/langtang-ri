import { Prisma, PrismaClient } from '@prisma/client';
import type { CouponState } from './coupon-rules';

const DETAILS = {
  packages: { select: { id: true, slug: true, name: true }, orderBy: { name: 'asc' } },
  updatedBy: { select: { firstName: true, lastName: true, email: true } },
  _count: { select: { bookings: true } },
} satisfies Prisma.CouponInclude;

export type CouponWithDetails = Prisma.CouponGetPayload<{ include: typeof DETAILS }>;

/** Its packages are given apart. */
type CouponData = Omit<Prisma.CouponUncheckedCreateInput, 'packages' | 'allPackages' | 'usedCount' | 'version'>;

const connect = (ids: string[] | null) => (ids ?? []).map((id) => ({ id }));

/** A booking counts or releases its use in BookingRepository, together with its places. */
export class CouponRepository {
  constructor(private prisma: PrismaClient) {}

  findById(id: string) {
    return this.prisma.coupon.findUnique({ where: { id }, include: DETAILS });
  }

  findByCode(code: string) {
    return this.prisma.coupon.findUnique({ where: { code }, include: DETAILS });
  }

  /** Newest first. */
  findMany(where: Prisma.CouponWhereInput, options: { skip: number; take: number }) {
    return this.prisma.coupon.findMany({ where, include: DETAILS, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], ...options });
  }

  /** The same as `couponState`, which shows it: the first that applies counts. */
  stateFilter(state: CouponState, today: Date): Prisma.CouponWhereInput {
    const { maxUses } = this.prisma.coupon.fields;
    // `not` leaves out empty columns, so each test names them.
    const started: Prisma.CouponWhereInput = { OR: [{ startsOn: null }, { startsOn: { lte: today } }] };
    const notEnded: Prisma.CouponWhereInput = { OR: [{ endsOn: null }, { endsOn: { gte: today } }] };
    const filters: Record<CouponState, Prisma.CouponWhereInput> = {
      off: { isActive: false },
      scheduled: { isActive: true, startsOn: { gt: today } },
      ended: { isActive: true, AND: [started], endsOn: { lt: today } },
      'used-up': { isActive: true, AND: [started, notEnded], maxUses: { not: null }, usedCount: { gte: maxUses } },
      active: { isActive: true, AND: [started, notEnded, { OR: [{ maxUses: null }, { usedCount: { lt: maxUses } }] }] },
    };
    return filters[state];
  }

  count(where: Prisma.CouponWhereInput) {
    return this.prisma.coupon.count({ where });
  }

  /** What each took off in all, on bookings that aren't cancelled. */
  async sumDiscounts(ids: string[]) {
    const rows = await this.prisma.booking.groupBy({ by: ['couponId'], where: { couponId: { in: ids }, holdsCoupon: true }, _sum: { discount: true } });
    return new Map(rows.map(({ couponId, _sum }) => [couponId, _sum.discount?.toNumber() ?? 0]));
  }

  countPackages(ids: string[]) {
    return this.prisma.package.count({ where: { id: { in: ids } } });
  }

  create(data: CouponData, packageIds: string[] | null) {
    return this.prisma.coupon.create({ data: { ...data, allPackages: packageIds === null, packages: { connect: connect(packageIds) } }, include: DETAILS });
  }

  /** Returns false when someone else has saved since `version`. */
  update(id: string, version: number, data: CouponData, packageIds: string[] | null) {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.coupon.updateMany({
        where: { id, version },
        data: { ...data, allPackages: packageIds === null, editedAt: new Date(), version: { increment: 1 } },
      });
      if (count === 0) return false;
      await tx.coupon.update({ where: { id }, data: { packages: { set: connect(packageIds) } } });
      return true;
    });
  }

  delete(id: string) {
    return this.prisma.coupon.delete({ where: { id } });
  }
}
