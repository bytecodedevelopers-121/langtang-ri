import { Prisma, PrismaClient } from '@prisma/client';

// `id` last so documents sharing a sort order never swap between pages.
const ORDER: Prisma.CompanyDocumentOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

export class CompanyDocumentRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.CompanyDocumentCreateInput) {
    return this.prisma.companyDocument.create({ data });
  }

  update(id: string, data: Prisma.CompanyDocumentUpdateInput) {
    return this.prisma.companyDocument.update({ where: { id }, data });
  }

  findById(id: string) {
    return this.prisma.companyDocument.findFirst({ where: { id, deletedAt: null } });
  }

  findMany(where: Prisma.CompanyDocumentWhereInput, options: { skip: number; take: number }) {
    return this.prisma.companyDocument.findMany({ where, orderBy: ORDER, ...options });
  }

  findManyPublic(where: Prisma.CompanyDocumentWhereInput, options: { skip: number; take: number }) {
    return this.prisma.companyDocument.findMany({
      where,
      orderBy: ORDER,
      select: { id: true, title: true, imageUrl: true },
      ...options,
    });
  }

  /** New ones go last. */
  async nextSortOrder() {
    const { _max } = await this.prisma.companyDocument.aggregate({ _max: { sortOrder: true } });
    return (_max.sortOrder ?? 0) + 1;
  }

  reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.companyDocument.updateMany({ where: { id }, data: { sortOrder: index + 1 } })));
  }

  count(where: Prisma.CompanyDocumentWhereInput) {
    return this.prisma.companyDocument.count({ where });
  }

  softDelete(id: string) {
    return this.prisma.companyDocument.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
