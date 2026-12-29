import { BookingStatus, Prisma, PrismaClient, type Booking } from '@prisma/client';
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

/** While a booking on a group departure has one of these, its travellers take up places on it. */
const HOLDS_PLACES: BookingStatus[] = ['NEW', 'CONFIRMED', 'COMPLETED'];

type Transaction = Prisma.TransactionClient;

export class BookingRepository {
  constructor(private prisma: PrismaClient) {}

  /** On a group departure its places are taken at the same time. Returns null, and saves nothing, if there are too few left. */
  create(data: Omit<Prisma.BookingUncheckedCreateInput, 'packageId' | 'startDate' | 'placesHeld'> & { packageId: string; startDate: Date }) {
    return this.prisma.$transaction(async (tx) => {
      if (data.isGroupDate && !(await this.takePlaces(tx, data))) return null;
      return tx.booking.create({ data: { ...data, placesHeld: data.isGroupDate ? data.travelers : 0 } });
    });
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
   * Moves a booking from one status to another, and takes or gives back its places on a group departure.
   * Returns whether the places left on the date changed.
   */
  changeStatus(id: string, from: BookingStatus, to: BookingStatus) {
    return this.prisma.$transaction(async (tx) => {
      // Two people changing it at once: only the first gets through, so places are never counted twice.
      const claimed = await tx.booking.updateMany({ where: { id, status: from }, data: { status: to } });
      if (claimed.count === 0) throw new ApiError(409, 'Someone else has just changed this booking. Refresh to see the latest.');
      const booking = await tx.booking.findUniqueOrThrow({ where: { id } });
      const holds = HOLDS_PLACES.includes(to);
      if (holds === booking.placesHeld > 0) return false;
      return holds ? this.takePlacesAgain(tx, booking) : this.givePlacesBack(tx, booking);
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
      if (!booking.placesHeld || !booking.packageId) return false;
      const { packageId, startDate, placesHeld } = booking;
      const { count } = await tx.packageDeparture.updateMany({ where: { packageId, startDate }, data: { spotsLeft: { increment: placesHeld } } });
      return count > 0;
    });
  }
}
