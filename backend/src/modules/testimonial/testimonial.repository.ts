import { Prisma, PrismaClient } from '@prisma/client';

// `id` last so testimonials sharing a sort order never swap between pages.
const ORDER: Prisma.TestimonialOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

const WITH_PACKAGE = { package: { select: { id: true, name: true } } } satisfies Prisma.TestimonialInclude;

export class TestimonialRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.TestimonialUncheckedCreateInput) {
    return this.prisma.testimonial.create({ data, include: WITH_PACKAGE });
  }

  update(id: string, data: Prisma.TestimonialUncheckedUpdateInput) {
    return this.prisma.testimonial.update({ where: { id }, data, include: WITH_PACKAGE });
  }

  findById(id: string) {
    return this.prisma.testimonial.findFirst({ where: { id, deletedAt: null }, include: WITH_PACKAGE });
  }

  findMany(where: Prisma.TestimonialWhereInput, options: { skip: number; take: number }) {
    return this.prisma.testimonial.findMany({ where, orderBy: ORDER, include: WITH_PACKAGE, ...options });
  }

  findManyPublic(where: Prisma.TestimonialWhereInput, options: { skip: number; take: number }) {
    return this.prisma.testimonial.findMany({
      where,
      orderBy: ORDER,
      select: { id: true, name: true, role: true, quote: true, rating: true, photoUrl: true, videoUrl: true },
      ...options,
    });
  }

  /** New ones go last. */
  async nextSortOrder() {
    const { _max } = await this.prisma.testimonial.aggregate({ _max: { sortOrder: true } });
    return (_max.sortOrder ?? 0) + 1;
  }

  reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.testimonial.updateMany({ where: { id }, data: { sortOrder: index + 1 } })));
  }

  count(where: Prisma.TestimonialWhereInput) {
    return this.prisma.testimonial.count({ where });
  }

  softDelete(id: string) {
    return this.prisma.testimonial.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
