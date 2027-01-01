import { BookingStatus, Prisma, PrismaClient, type Booking, type Coupon } from '@prisma/client';
import { USED_UP } from '../coupon/coupon-rules';
import { ApiError } from '../../common/exceptions/api-error';

const DETAILS = {
  package: { select: { id: true, slug: true, name: true } },
  invoice: true,
  payments: {
    orderBy: [{ paidAt: 'desc' }, { createdAt: 'desc' }],
    include: { recordedBy: { select: { firstName: true, lastName: true, email: true } } },
  },
} satisfies Prisma.BookingInclude;

export type BookingWithDetails = Prisma.BookingGetPayload<{ include: typeof DETAILS }>;

/** While a booking has one of these, its travellers take up places on a group departure, and it counts as a use of its coupon. */
const HOLDS: BookingStatus[] = ['NEW', 'CONFIRMED', 'COMPLETED'];

type Transaction = Prisma.TransactionClient;

/** Names the field, so that the website can tell it from a change of price or places. */
export function couponRefused(message: string) {
  const error = new ApiError(409, `${message} Remove the code or try another one.`);
  error.fieldErrors = [{ field: 'promoCode', message }];
  return error;
}

export class BookingRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * On a group departure its places are taken at the same time, and so is a use of its coupon. Returns null, and saves
   * nothing, if there are too few places left. Everything here locks places before coupons, so no two can wait for each other.
   */
  create(
    data: Omit<Prisma.BookingUncheckedCreateInput, 'packageId' | 'startDate' | 'placesHeld' | 'couponId' | 'holdsCoupon'> & { packageId: string; startDate: Date },
    coupon: Coupon | null,
  ) {
    return this.prisma.$transaction(async (tx) => {
      if (data.isGroupDate && !(await this.takePlaces(tx, data))) return null;
      if (coupon) await this.useCoupon(tx, coupon, data.email);
      return tx.booking.create({ data: { ...data, placesHeld: data.isGroupDate ? data.travelers : 0, couponId: coupon?.id, holdsCoupon: coupon !== null } });
    });
  }

  /** Counts one more use, or throws, which also gives back the places. `coupon` is how it was when the price was worked out. */
  private async useCoupon(tx: Transaction, { id, version, maxUses, maxUsesPerCustomer }: Coupon, email: string) {
    // In one step, so that two people can't both get the last use. Another version has other rules, or another discount.
    const { count } = await tx.coupon.updateMany({
      where: { id, version, ...(maxUses === null ? {} : { usedCount: { lt: maxUses } }) },
      data: { usedCount: { increment: 1 } },
    });
    if (count === 0) {
      const now = await tx.coupon.findUnique({ where: { id }, select: { version: true } });
      throw couponRefused(now?.version === version ? USED_UP : 'That code has just changed.');
    }
    if (maxUsesPerCustomer === null) return;
    // The update has locked the coupon, so nobody else can add a booking with it until this one is saved.
    // Not Prisma's case-insensitive search, which takes the _ in an address for any letter.
    const [{ used }] = await tx.$queryRaw<[{ used: number }]>`
      SELECT count(*)::int AS used FROM bookings WHERE "couponId" = ${id} AND "holdsCoupon" AND lower(email) = lower(${email})`;
    if (used >= maxUsesPerCustomer) throw couponRefused('You have already used that code.');
  }

  /** Cancelling gives the use back. Reopening takes it again, also from a coupon that has ended since: its price was agreed. */
  private async holdCoupon(tx: Transaction, { id, couponId, holdsCoupon }: Booking, holds: boolean) {
    if (!couponId || holds === holdsCoupon) return;
    await tx.booking.update({ where: { id }, data: { holdsCoupon: holds } });
    await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: holds ? 1 : -1 } } });
  }

  findById(id: string) {
    return this.prisma.booking.findUnique({ where: { id }, include: DETAILS });
  }

  findBySubmission(submissionId: string) {
    return this.prisma.booking.findUnique({ where: { submissionId }, select: { reference: true } });
  }

  /** Newest first. */
  findMany(where: Prisma.BookingWhereInput, options: { skip: number; take: number }) {
    return this.prisma.booking.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], ...options });
  }

  count(where: Prisma.BookingWhereInput) {
    return this.prisma.booking.count({ where });
  }

  /** Travellers on new and confirmed bookings from this day on, for each package, date, kind of trip and status. */
  countUpcomingTravelers(from: Date) {
    return this.prisma.booking.groupBy({
      by: ['packageId', 'packageName', 'startDate', 'isGroupDate', 'status'],
      where: { startDate: { gte: from }, status: { in: ['NEW', 'CONFIRMED'] } },
      _sum: { travelers: true },
    });
  }

  findUpcomingDates(from: Date) {
    return this.prisma.packageDeparture.findMany({
      where: { startDate: { gte: from } },
      select: {
        packageId: true,
        startDate: true,
        spotsLeft: true,
        package: { select: { name: true, isActive: true, destination: { select: { isActive: true } }, activity: { select: { isActive: true } } } },
      },
    });
  }

  paymentFilter(payment: 'unpaid' | 'partial' | 'paid'): Prisma.BookingWhereInput {
    const { total } = this.prisma.booking.fields;
    if (payment === 'unpaid') return { amountPaid: 0 };
    return { amountPaid: payment === 'paid' ? { gt: 0, gte: total } : { gt: 0, lt: total } };
  }

  setStaffNotes(id: string, staffNotes: string | null) {
    return this.prisma.booking.update({ where: { id }, data: { staffNotes } });
  }

  /**
   * Moves a booking from one status to another, and takes or gives back its places on a group departure and its use of a coupon.
   * Returns whether the places left on the date changed.
   */
  changeStatus(id: string, from: BookingStatus, to: BookingStatus) {
    return this.prisma.$transaction(async (tx) => {
      // Two people changing it at once: only the first gets through, so places are never counted twice.
      const claimed = await tx.booking.updateMany({ where: { id, status: from }, data: { status: to } });
      if (claimed.count === 0) throw new ApiError(409, 'Someone else has just changed this booking. Refresh to see the latest.');
      const booking = await tx.booking.findUniqueOrThrow({ where: { id } });
      const holds = HOLDS.includes(to);
      const placesChanged = holds !== booking.placesHeld > 0 && (await (holds ? this.takePlacesAgain(tx, booking) : this.givePlacesBack(tx, booking)));
      await this.holdCoupon(tx, booking, holds);
      return placesChanged;
    });
  }

  /** In one step, so that two people can't both get the last places. Returns whether there were enough. */
  private async takePlaces(tx: Transaction, { packageId, startDate, travelers }: { packageId: string; startDate: Date; travelers: number }) {
    const { count } = await tx.packageDeparture.updateMany({
      where: { packageId, startDate, spotsLeft: { gte: travelers } },
      data: { spotsLeft: { decrement: travelers } },
    });
    return count > 0;
  }

  /** For a booking that is reopened after it was cancelled. */
  private async takePlacesAgain(tx: Transaction, { id, packageId, startDate, travelers, isGroupDate }: Booking) {
    if (!isGroupDate || !packageId) return false;
    if (!(await this.takePlaces(tx, { packageId, startDate, travelers }))) {
      const departure = await tx.packageDeparture.findUnique({ where: { packageId_startDate: { packageId, startDate } } });
      // Staff have removed the departure, so there is nothing to count.
      if (!departure) return false;
      throw new ApiError(
        409,
        `This date has ${departure.spotsLeft} ${departure.spotsLeft === 1 ? 'place' : 'places'} left, but the booking needs ${travelers}. To take it anyway, first raise the places left in the package's Departures tab.`,
      );
    }
    await tx.booking.update({ where: { id }, data: { placesHeld: travelers } });
    return true;
  }

  private async givePlacesBack(tx: Transaction, { id, packageId, startDate, placesHeld }: { id: string; packageId: string | null; startDate: Date; placesHeld: number }) {
    await tx.booking.update({ where: { id }, data: { placesHeld: 0 } });
    if (!packageId) return false;
    const { count } = await tx.packageDeparture.updateMany({ where: { packageId, startDate }, data: { spotsLeft: { increment: placesHeld } } });
    return count > 0;
  }

  /** Returns false if the amount is more than what is still owed, even when two people record one at once. */
  addPayment(booking: { id: string; total: Prisma.Decimal }, data: Omit<Prisma.BookingPaymentUncheckedCreateInput, 'bookingId'> & { amount: number }) {
    return this.prisma.$transaction(async (tx) => {
      const added = await tx.booking.updateMany({
        where: { id: booking.id, amountPaid: { lte: booking.total.minus(data.amount) } },
        data: { amountPaid: { increment: data.amount } },
      });
      if (added.count === 0) return false;
      await tx.bookingPayment.create({ data: { ...data, bookingId: booking.id } });
      return true;
    });
  }

  /** Returns false if there is no such payment on this booking. */
  removePayment(bookingId: string, paymentId: string) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.bookingPayment.findFirst({ where: { id: paymentId, bookingId } });
      if (!payment || (await tx.bookingPayment.deleteMany({ where: { id: paymentId } })).count === 0) return false;
      await tx.booking.update({ where: { id: bookingId }, data: { amountPaid: { decrement: payment.amount } } });
      return true;
    });
  }

  createInvoice(bookingId: string, note: string | null) {
    return this.prisma.bookingInvoice.create({ data: { bookingId, note } });
  }

  /** Deletes the booking with its payments and invoice. Returns whether places were given back. */
  delete(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.delete({ where: { id } });
      const { packageId, startDate, placesHeld, couponId, holdsCoupon } = booking;
      const places = placesHeld && packageId ? await tx.packageDeparture.updateMany({ where: { packageId, startDate }, data: { spotsLeft: { increment: placesHeld } } }) : null;
      if (couponId && holdsCoupon) await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { decrement: 1 } } });
      return places !== null && places.count > 0;
    });
  }
}
