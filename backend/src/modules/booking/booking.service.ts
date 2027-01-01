import { randomInt } from 'node:crypto';
import { Prisma, type Booking } from '@prisma/client';
import { BookingRepository, couponRefused, type BookingWithDetails } from './booking.repository';
import { renderInvoicePdf } from './booking-invoice.pdf';
import { chargeLines, invoiceNumber, METHOD_LABELS, paymentState } from './booking-ledger';
import { extraQuantity, quoteBooking } from './booking-quote';
import { bookingAlertEmail, bookingReceivedEmail } from './booking.mail';
import { CreateBookingDtoType, CreateInvoiceDtoType, GetBookingsDtoType, RecordPaymentDtoType, UpdateBookingDtoType } from './dto';
import { BookingOptionsService } from '../booking-options/booking-options.service';
import { couponProblem } from '../coupon/coupon-rules';
import { couponTerms, type CouponService } from '../coupon/coupon.service';
import { PackageService } from '../package/package.service';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { mailConfig } from '../../config/mail';
import { sendMail } from '../../lib/mail';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Without 0/O and 1/I/L, which are easily mixed up when read aloud.
const REFERENCE_CHARACTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const newReference = () => `LR-${Array.from({ length: 8 }, () => REFERENCE_CHARACTERS[randomInt(REFERENCE_CHARACTERS.length)]).join('')}`;

/** How many upcoming departures the dashboard shows. */
const UPCOMING_DEPARTURES = 8;

interface UpcomingDeparture {
  /** Null once the package is deleted. */
  packageId: string | null;
  packageName: string;
  startDate: string;
  /** Null for private trips, which have no limit. */
  spotsLeft: number | null;
  /** Travellers on confirmed bookings. */
  confirmed: number;
  /** Travellers on new bookings, which staff haven't confirmed yet. */
  waiting: number;
}

const toDateText = (date: Date) => date.toISOString().slice(0, 10);

/** Amounts as numbers, and dates without a time so no time zone can move them to another day. */
function toView(booking: Booking) {
  const [total, amountPaid] = [booking.total.toNumber(), booking.amountPaid.toNumber()];
  return {
    ...booking,
    startDate: toDateText(booking.startDate),
    rate: booking.rate.toNumber(),
    total,
    discount: booking.discount.toNumber(),
    payNow: booking.payNow.toNumber(),
    cardFee: booking.cardFee.toNumber(),
    amountPaid,
    balance: booking.total.minus(booking.amountPaid).toNumber(),
    paymentState: paymentState(total, amountPaid),
  };
}

const toDetailedView = (booking: BookingWithDetails) => ({
  ...toView(booking),
  package: booking.package,
  charges: chargeLines(booking),
  payments: booking.payments.map((payment) => ({ ...payment, amount: payment.amount.toNumber(), paidAt: toDateText(payment.paidAt) })),
  invoice: booking.invoice && { ...booking.invoice, number: invoiceNumber(booking.invoice) },
});

// Matches the tag in frontend/src/features/packages/api: package pages show the places left.
const refreshPlacesLeft = () => void revalidateFrontendTags(['packages']);

export class BookingService {
  constructor(
    private repository: BookingRepository,
    private packages: PackageService,
    private bookingOptions: BookingOptionsService,
    private coupons: CouponService,
  ) {}

  /** Saves the booking, or finds it if this is a repeat of one that was already saved. */
  async create(dto: CreateBookingDtoType) {
    const { submissionId } = dto;
    if (!submissionId) return this.createNew(dto);
    // Before any other check: the first one may have taken the last seats.
    const saved = await this.repository.findBySubmission(submissionId);
    if (saved) return saved;
    try {
      return await this.createNew(dto);
    } catch (err) {
      // Both arrived at once, and the other was saved first.
      const other = await this.repository.findBySubmission(submissionId);
      if (other) return other;
      throw err;
    }
  }

  /** Holds the places on a group departure, and emails the traveller and staff. Takes no payment. */
  private async createNew(dto: CreateBookingDtoType) {
    const { packageSlug, isGroupDate, startDate, travelers, addOnIds, depositPercent, fullName, email, country, phone, whatsapp, notes } = dto;
    const options = await this.bookingOptions.current();
    if (!options.isOpen) throw new ApiError(409, 'We are not taking bookings on the website at the moment. Please contact us instead.');
    if (travelers > options.maxTravelers) throw new ApiError(409, `For more than ${options.maxTravelers} travelers, please contact us.`);
    if (startDate <= new Date().toISOString().slice(0, 10)) throw new ApiError(409, 'Please choose a start date after today.');

    const trip = await this.packages.findBySlugPublic(packageSlug);
    const departure = isGroupDate ? trip.departures.find((item) => item.startDate === startDate) : undefined;
    if (isGroupDate && !departure) throw new ApiError(409, 'This departure is no longer available. Please choose another date.');
    if (departure && departure.spotsLeft < travelers) {
      throw new ApiError(
        409,
        departure.spotsLeft === 0
          ? 'This departure is sold out. Please choose another date.'
          : `This departure has only ${departure.spotsLeft} ${departure.spotsLeft === 1 ? 'seat' : 'seats'} left.`,
      );
    }

    const addOns = trip.extras
      .filter(({ id }) => addOnIds.includes(id))
      .map(({ id, name, price, chargeBy, ...extra }) => ({ id, name, price, chargeBy, quantity: extraQuantity({ chargeBy, ...extra }, travelers) }));
    const coupon = dto.promoCode ? await this.coupons.findByCode(dto.promoCode) : null;
    const problem = dto.promoCode && couponProblem(coupon, packageSlug);
    if (problem) throw couponRefused(problem);
    const terms = coupon && couponTerms(coupon);
    const quote = quoteBooking({
      price: departure?.price ?? trip.price,
      groupPrices: departure?.hasOwnPrice ? [] : trip.groupPrices,
      travelers,
      addOns,
      coupon: terms,
      depositPercent,
      cardFeePercent: options.cardFeePercent,
    });
    if (terms && quote.discount === 0) throw couponRefused(`That code is for bookings of at least US$${terms.minSubtotal}.`);
    if (depositPercent !== null && !options.deposits.includes(depositPercent)) {
      throw new ApiError(409, 'The ways to pay have changed. Please refresh the page to see them.');
    }
    if (addOns.length !== addOnIds.length || quote.total !== dto.total) {
      throw new ApiError(409, 'The price of this trip has changed. Please refresh the page to see the new price.');
    }

    const data = {
      reference: newReference(),
      submissionId: dto.submissionId,
      packageId: trip.id,
      packageName: trip.name,
      durationDays: trip.durationDays,
      startDate: new Date(startDate),
      isGroupDate,
      travelers,
      addOns,
      promoCode: coupon?.code ?? null,
      paymentChoice: depositPercent === null ? 'FULL' : 'DEPOSIT',
      depositPercent,
      ...quote,
      fullName,
      email,
      country,
      phone,
      whatsapp,
      notes,
    } as const;
    const booking = await this.repository.create(data, coupon);
    if (!booking) throw new ApiError(409, 'Someone has just booked the last seats on this departure. Please choose another date, or fewer travelers.');
    if (isGroupDate) refreshPlacesLeft();
    // Not waited for: a mail problem must never lose a booking. sendMail logs its own failures.
    void sendMail({ to: booking.email, ...bookingReceivedEmail(booking) });
    if (mailConfig.enquiryAdminEmails) void sendMail({ to: mailConfig.enquiryAdminEmails, ...bookingAlertEmail(booking) });
    return { reference: booking.reference };
  }

  async findAll(dto: GetBookingsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const contains = { contains: dto.search, mode: 'insensitive' } as const;
    const where: Prisma.BookingWhereInput = {
      ...(dto.status ? { status: dto.status } : {}),
      ...(dto.packageId ? { packageId: dto.packageId } : {}),
      ...(dto.couponId ? { couponId: dto.couponId } : {}),
      ...(dto.startDate ? { startDate: new Date(dto.startDate) } : {}),
      ...(dto.date ? { isGroupDate: dto.date === 'group' } : {}),
      ...(dto.payment ? this.repository.paymentFilter(dto.payment) : {}),
      ...(dto.search
        ? { OR: [{ reference: contains }, { fullName: contains }, { email: contains }, { phone: contains }, { packageName: contains }] }
        : {}),
    };
    const [items, total] = await Promise.all([this.repository.findMany(where, { skip, take }), this.repository.count(where)]);
    return PaginationDto.create({ items: items.map(toView), page, perPage, total });
  }

  /** The next trips to leave: the packages' group departures, and private trips that someone has booked. */
  async findUpcomingDepartures() {
    const today = new Date(toDateText(new Date()));
    const [dates, groups] = await Promise.all([this.repository.findUpcomingDates(today), this.repository.countUpcomingTravelers(today)]);

    const departures = new Map<string, UpcomingDeparture>();
    for (const { packageId, startDate, spotsLeft, package: trip } of dates) {
      const day = toDateText(startDate);
      departures.set(`${packageId} ${day}`, { packageId, packageName: trip.name, startDate: day, spotsLeft, confirmed: 0, waiting: 0 });
    }
    for (const { packageId, packageName, startDate, isGroupDate, status, _sum } of groups) {
      const day = toDateText(startDate);
      const key = `${packageId ?? packageName} ${day}${isGroupDate ? '' : ' private'}`;
      const departure = departures.get(key) ?? { packageId, packageName, startDate: day, spotsLeft: null, confirmed: 0, waiting: 0 };
      departure[status === 'CONFIRMED' ? 'confirmed' : 'waiting'] += _sum.travelers ?? 0;
      departures.set(key, departure);
    }
    // A hidden package's date matters only while someone is booked on it.
    for (const { packageId, startDate, package: trip } of dates) {
      const key = `${packageId} ${toDateText(startDate)}`;
      const departure = departures.get(key);
      const isVisible = trip.isActive && trip.destination.isActive && trip.activity.isActive;
      if (departure && !isVisible && departure.confirmed + departure.waiting === 0) departures.delete(key);
    }
    return [...departures.values()]
      .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.packageName.localeCompare(b.packageName))
      .slice(0, UPCOMING_DEPARTURES);
  }

  private async find(id: string) {
    const booking = await this.repository.findById(id);
    if (!booking) throw new ApiError(404, 'Booking not found');
    return booking;
  }

  async findById(id: string) {
    return toDetailedView(await this.find(id));
  }

  async update(id: string, dto: UpdateBookingDtoType) {
    const booking = await this.find(id);
    if (dto.staffNotes !== undefined) await this.repository.setStaffNotes(id, dto.staffNotes);
    if (dto.status && dto.status !== booking.status) {
      if (await this.repository.changeStatus(id, booking.status, dto.status)) refreshPlacesLeft();
    }
    return this.findById(id);
  }

  async recordPayment(id: string, { paidAt, ...dto }: RecordPaymentDtoType, recordedById: string) {
    // A day of slack, because it may already be tomorrow where the staff are.
    if (new Date(paidAt).getTime() > Date.now() + 86_400_000) throw new ApiError(400, 'The payment date cannot be in the future');
    const booking = await this.find(id);
    if (!(await this.repository.addPayment(booking, { ...dto, paidAt: new Date(paidAt), recordedById }))) {
      const { balance } = await this.findById(id);
      throw new ApiError(409, balance > 0 ? `Only US$${balance.toFixed(2)} is still owed on this booking` : 'This booking is already paid in full');
    }
    return this.findById(id);
  }

  async removePayment(id: string, paymentId: string) {
    if (!(await this.repository.removePayment(id, paymentId))) throw new ApiError(404, 'Payment not found');
    return this.findById(id);
  }

  async createInvoice(id: string, { note }: CreateInvoiceDtoType) {
    await this.find(id);
    try {
      await this.repository.createInvoice(id, note);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw new ApiError(409, 'This booking already has an invoice');
      throw err;
    }
    return this.findById(id);
  }

  /** Made afresh each time, so it always shows the latest payments. */
  async renderInvoice(id: string) {
    const booking = await this.find(id);
    if (!booking.invoice) throw new ApiError(404, 'This booking has no invoice yet');
    const number = invoiceNumber(booking.invoice);
    const pdf = await renderInvoicePdf({
      number,
      issuedAt: booking.invoice.createdAt,
      note: booking.invoice.note,
      company: { name: mailConfig.fromName, email: mailConfig.fromEmail },
      reference: booking.reference,
      customer: { name: booking.fullName, email: booking.email, phone: booking.phone },
      trip: { name: booking.packageName, startDate: booking.startDate, durationDays: booking.durationDays, travelers: booking.travelers, isGroupDate: booking.isGroupDate },
      charges: chargeLines(booking),
      payments: [...booking.payments].reverse().map((payment) => ({ ...payment, method: METHOD_LABELS[payment.method], amount: payment.amount.toNumber() })),
      total: booking.total.toNumber(),
      paid: booking.amountPaid.toNumber(),
    });
    return { filename: `${number}.pdf`, pdf };
  }

  async remove(id: string) {
    await this.find(id);
    if (await this.repository.delete(id)) refreshPlacesLeft();
  }
}
