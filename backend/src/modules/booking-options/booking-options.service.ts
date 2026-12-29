import { randomUUID } from 'node:crypto';
import { defaultBookingOptions } from './booking-options.defaults';
import type { BookingOptionsRepository } from './booking-options.repository';
import type { SaveBookingOptionsDtoType } from './dto';
import type { AddOn, BookingOptionsData, GroupDiscount, PromoCode } from './types';
import { ApiError } from '../../common/exceptions/api-error';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

type Row = NonNullable<Awaited<ReturnType<BookingOptionsRepository['find']>>>;

const toData = (row: Row): BookingOptionsData => ({
  isOpen: row.isOpen,
  maxTravelers: row.maxTravelers,
  deposits: row.deposits,
  cardFeePercent: row.cardFeePercent.toNumber(),
  addOns: row.addOns as unknown as AddOn[],
  groupDiscounts: row.groupDiscounts as unknown as GroupDiscount[],
  promoCodes: row.promoCodes as unknown as PromoCode[],
});

const nameOf = (person: Row['updatedBy']) => person && ([person.firstName, person.lastName].filter(Boolean).join(' ') || person.email);

export class BookingOptionsService {
  constructor(private repository: BookingOptionsRepository) {}

  /** What every booking is checked against. */
  async current(): Promise<BookingOptionsData> {
    const row = await this.repository.find();
    return row ? toData(row) : defaultBookingOptions;
  }

  /** For the website. Says whether there are promo codes, but never what they are. */
  async findPublic() {
    const { promoCodes, ...options } = await this.current();
    return { ...options, hasPromoCodes: promoCodes.length > 0 };
  }

  async checkPromoCode(code: string): Promise<PromoCode> {
    const promo = (await this.current()).promoCodes.find((item) => item.code === code.toUpperCase());
    if (!promo) throw new ApiError(404, 'That code isn’t valid.');
    return promo;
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

  async save({ version, addOns, deposits, groupDiscounts, ...rest }: SaveBookingOptionsDtoType, userId: string) {
    // An id is only kept if it is already in use, so each add-on has its own.
    const unused = new Set((await this.current()).addOns.map(({ id }) => id));
    const options: BookingOptionsData = {
      ...rest,
      deposits: [...deposits].sort((a, b) => a - b),
      groupDiscounts: [...groupDiscounts].sort((a, b) => a.minTravelers - b.minTravelers),
      addOns: addOns.map(({ id, ...addOn }) => ({ ...addOn, id: id && unused.delete(id) ? id : randomUUID() })),
    };
    if (!(await this.repository.save(version, options, userId))) {
      throw new ApiError(409, 'Someone else has changed the booking options since you opened them. Reload the page to see their changes.');
    }
    // Matches the tag in frontend/src/features/bookings/api/get-booking-options.ts.
    void revalidateFrontendTags(['booking-options']);
    return this.findForEditing();
  }
}
