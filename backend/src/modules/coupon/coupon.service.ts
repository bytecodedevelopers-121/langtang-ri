import { Prisma } from '@prisma/client';
import { couponProblem, couponState, todayInNepal } from './coupon-rules';
import type { CouponRepository, CouponWithDetails } from './coupon.repository';
import type { CheckCouponDtoType, CreateCouponDtoType, GetCouponsDtoType, UpdateCouponDtoType } from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { runHardDelete } from '../../lib/hard-delete';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

const toDateText = (date: Date | null) => date && date.toISOString().slice(0, 10);
const toDate = (text: string | null) => text === null ? null : new Date(text);
const nameOf = (person: CouponWithDetails['updatedBy']) => person && ([person.firstName, person.lastName].filter(Boolean).join(' ') || person.email);

/** What a discount is worked out from, as numbers. */
export const couponTerms = ({ type, value, maxDiscount, minSubtotal }: Pick<CouponWithDetails, 'type' | 'value' | 'maxDiscount' | 'minSubtotal'>) => ({
  type,
  value: value.toNumber(),
  maxDiscount: maxDiscount?.toNumber() ?? null,
  minSubtotal: minSubtotal.toNumber(),
});

const toView = ({ packages, allPackages, updatedBy, _count, ...coupon }: CouponWithDetails, totalDiscount: number) => ({
  ...coupon,
  ...couponTerms(coupon),
  startsOn: toDateText(coupon.startsOn),
  endsOn: toDateText(coupon.endsOn),
  /** Null for every package. */
  packages: allPackages ? null : packages,
  state: couponState(coupon),
  /** Cancelled ones too, unlike `usedCount`. With any, it can't be deleted and its code stays as it is. */
  bookings: _count.bookings,
  totalDiscount,
  updatedBy: nameOf(updatedBy),
});

/** The website asks for a code only when there is one. Matches the tag in frontend/src/features/bookings/api/get-booking-options.ts. */
const refreshWebsite = () => void revalidateFrontendTags(['booking-options']);

const IN_USE = 'This coupon has bookings, so it can’t be deleted. Turn it off instead.';

export class CouponService {
  constructor(private repository: CouponRepository) {}

  /**
   * Whether to ask travellers for a code. Scheduled ones count too: the website keeps this answer until the
   * next change by staff, so it wouldn't notice their first day.
   */
  async hasAny() {
    const where: Prisma.CouponWhereInput = { isActive: true, OR: [{ endsOn: null }, { endsOn: { gte: todayInNepal() } }] };
    return (await this.repository.count(where)) > 0;
  }

  findByCode(code: string) {
    return this.repository.findByCode(code.toUpperCase());
  }

  /** For the booking form. The limit for each customer, and the minimum, are checked with the booking itself. */
  async check({ code, packageSlug }: CheckCouponDtoType) {
    const coupon = await this.findByCode(code);
    const problem = couponProblem(coupon, packageSlug);
    if (!coupon || problem) throw new ApiError(404, problem!);
    const terms = couponTerms(coupon);
    // `percent` is for pages that were opened before there were other kinds. If it makes their total wrong, the booking asks them to refresh.
    return { code: coupon.code, percent: terms.type === 'PERCENT' ? terms.value : 0, ...terms };
  }

  async findAll(dto: GetCouponsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const contains = { contains: dto.search, mode: 'insensitive' } as const;
    const where: Prisma.CouponWhereInput = {
      ...(dto.search ? { OR: [{ code: contains }, { name: contains }] } : {}),
      ...(dto.state ? { AND: [this.repository.stateFilter(dto.state, todayInNepal())] } : {}),
    };
    const [coupons, total] = await Promise.all([this.repository.findMany(where, { skip, take }), this.repository.count(where)]);
    const discounts = await this.repository.sumDiscounts(coupons.map(({ id }) => id));
    return PaginationDto.create({ items: coupons.map((coupon) => toView(coupon, discounts.get(coupon.id) ?? 0)), page, perPage, total });
  }

  private async find(id: string) {
    const coupon = await this.repository.findById(id);
    if (!coupon) throw new ApiError(404, 'Coupon not found');
    return coupon;
  }

  async findById(id: string) {
    const coupon = await this.find(id);
    return toView(coupon, (await this.repository.sumDiscounts([id])).get(id) ?? 0);
  }

  async create({ packageIds, ...dto }: CreateCouponDtoType, updatedById: string) {
    await this.assertPackagesExist(packageIds);
    const { id } = await this.withFreeCode(() => this.repository.create({ ...this.toData(dto), updatedById }, packageIds));
    refreshWebsite();
    return this.findById(id);
  }

  async update(id: string, { version, packageIds, ...dto }: UpdateCouponDtoType, updatedById: string) {
    const existing = await this.find(id);
    if (dto.code !== existing.code && existing._count.bookings > 0) throw new ApiError(409, 'This coupon has bookings, so its code can’t be changed.');
    await this.assertPackagesExist(packageIds);
    if (!(await this.withFreeCode(() => this.repository.update(id, version, { ...this.toData(dto), updatedById }, packageIds)))) {
      throw new ApiError(409, 'Someone else has changed this coupon since you opened it. Reload the page to see their changes.');
    }
    refreshWebsite();
    return this.findById(id);
  }

  async remove(id: string) {
    await this.find(id);
    await runHardDelete(() => this.repository.delete(id), IN_USE);
    refreshWebsite();
  }

  private toData({ startsOn, endsOn, ...rest }: Omit<CreateCouponDtoType, 'packageIds'>) {
    return { ...rest, startsOn: toDate(startsOn), endsOn: toDate(endsOn) };
  }

  private async assertPackagesExist(ids: string[] | null) {
    if (ids && (await this.repository.countPackages(ids)) !== ids.length) throw new ApiError(400, 'One of those packages no longer exists. Reload the page and choose again.');
  }

  private async withFreeCode<T>(save: () => Promise<T>): Promise<T> {
    try {
      return await save();
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw new ApiError(409, 'Another coupon already has this code.');
      throw err;
    }
  }
}
