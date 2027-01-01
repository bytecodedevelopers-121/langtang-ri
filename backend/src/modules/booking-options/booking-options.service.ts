import { defaultBookingOptions } from './booking-options.defaults';
import type { BookingOptionsRepository } from './booking-options.repository';
import type { SaveBookingOptionsDtoType } from './dto';
import type { BookingOptionsData } from './types';
import type { CouponService } from '../coupon/coupon.service';
import { ApiError } from '../../common/exceptions/api-error';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

type Row = NonNullable<Awaited<ReturnType<BookingOptionsRepository['find']>>>;

const toData = (row: Row): BookingOptionsData => ({
  isOpen: row.isOpen,
  maxTravelers: row.maxTravelers,
  deposits: row.deposits,
  cardFeePercent: row.cardFeePercent.toNumber(),
});

const nameOf = (person: Row['updatedBy']) => person && ([person.firstName, person.lastName].filter(Boolean).join(' ') || person.email);

export class BookingOptionsService {
  constructor(
    private repository: BookingOptionsRepository,
    private coupons: CouponService,
  ) {}

  /** What every booking is checked against. */
  async current(): Promise<BookingOptionsData> {
    const row = await this.repository.find();
    return row ? toData(row) : defaultBookingOptions;
  }

  /** For the website. Says whether there are promo codes, but never what they are. */
  async findPublic() {
    const [options, hasPromoCodes] = await Promise.all([this.current(), this.coupons.hasAny()]);
    return { ...options, hasPromoCodes };
  }

  async findForEditing() {
    const row = await this.repository.find();
    return {
      ...(row ? toData(row) : defaultBookingOptions),
      version: row?.version ?? 0,
      updatedAt: row?.updatedAt ?? null,
      updatedBy: row ? nameOf(row.updatedBy) : null,
    };
  }

  async save({ version, deposits, ...rest }: SaveBookingOptionsDtoType, userId: string) {
    const options: BookingOptionsData = {
      ...rest,
      deposits: [...deposits].sort((a, b) => a - b),
    };
    if (!(await this.repository.save(version, options, userId))) {
      throw new ApiError(409, 'Someone else has changed the booking options since you opened them. Reload the page to see their changes.');
    }
    // Matches the tag in frontend/src/features/bookings/api/get-booking-options.ts.
    void revalidateFrontendTags(['booking-options']);
    return this.findForEditing();
  }
}
