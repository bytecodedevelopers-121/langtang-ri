import { Prisma, PrismaClient } from '@prisma/client';

// `id` last so activities sharing a sort order never swap between pages.
const ORDER: Prisma.ActivityOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

export class ActivityRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.ActivityCreateInput) {
    return this.prisma.activity.create({ data });
  }

  update(id: string, data: Prisma.ActivityUpdateInput) {
    return this.prisma.activity.update({ where: { id }, data });
  }

  findById(id: string) {
    return this.prisma.activity.findUnique({ where: { id } });
  }

  findMany(where: Prisma.ActivityWhereInput, options: { skip: number; take: number }) {
    return this.prisma.activity.findMany({ where, orderBy: ORDER, ...options });
  }

  findManyPublic(where: Prisma.ActivityWhereInput, options: { skip: number; take: number }) {
    return this.prisma.activity.findMany({
      where,
      orderBy: ORDER,
      select: { id: true, slug: true, name: true, imageUrl: true },
      ...options,
    });
  }

  /** New ones go last. */
  async nextSortOrder() {
    const { _max } = await this.prisma.activity.aggregate({ _max: { sortOrder: true } });
    return (_max.sortOrder ?? 0) + 1;
  }

  reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.activity.updateMany({ where: { id }, data: { sortOrder: index + 1 } })));
  }

  count(where: Prisma.ActivityWhereInput) {
    return this.prisma.activity.count({ where });
  }

  async slugExists(slug: string) {
    return (await this.prisma.activity.count({ where: { slug } })) > 0;
  }

  delete(id: string) {
    return this.prisma.activity.delete({ where: { id } });
  }
}
