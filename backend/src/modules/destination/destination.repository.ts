import { Prisma, PrismaClient } from '@prisma/client';

// `id` last so destinations sharing a sort order never swap between pages.
const ORDER: Prisma.DestinationOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

export class DestinationRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.DestinationCreateInput) {
    return this.prisma.destination.create({ data });
  }

  update(id: string, data: Prisma.DestinationUpdateInput) {
    return this.prisma.destination.update({ where: { id }, data });
  }

  findById(id: string) {
    return this.prisma.destination.findUnique({ where: { id } });
  }

  findMany(where: Prisma.DestinationWhereInput, options: { skip: number; take: number }) {
    return this.prisma.destination.findMany({ where, orderBy: ORDER, ...options });
  }

  findManyPublic(where: Prisma.DestinationWhereInput, options: { skip: number; take: number }) {
    return this.prisma.destination.findMany({
      where,
      orderBy: ORDER,
      select: { id: true, slug: true, name: true, tagline: true, imageUrl: true },
      ...options,
    });
  }

  /** New ones go last. */
  async nextSortOrder() {
    const { _max } = await this.prisma.destination.aggregate({ _max: { sortOrder: true } });
    return (_max.sortOrder ?? 0) + 1;
  }

  reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.destination.updateMany({ where: { id }, data: { sortOrder: index + 1 } })));
  }

  count(where: Prisma.DestinationWhereInput) {
    return this.prisma.destination.count({ where });
  }

  async slugExists(slug: string) {
    return (await this.prisma.destination.count({ where: { slug } })) > 0;
  }

  delete(id: string) {
    return this.prisma.destination.delete({ where: { id } });
  }
}
