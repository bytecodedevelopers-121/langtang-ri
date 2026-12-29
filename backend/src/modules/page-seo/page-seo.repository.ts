import { PrismaClient } from '@prisma/client';
import type { SavePageSeoDtoType } from './page-seo.dto';

export class PageSeoRepository {
  constructor(private prisma: PrismaClient) {}

  findAll() {
    return this.prisma.pageSeo.findMany({ select: { path: true, metaTitle: true, metaDescription: true }, orderBy: { path: 'asc' } });
  }

  async save({ path, ...texts }: SavePageSeoDtoType) {
    await this.prisma.pageSeo.upsert({ where: { path }, create: { path, ...texts }, update: texts });
  }

  async remove(path: string) {
    await this.prisma.pageSeo.deleteMany({ where: { path } });
  }
}
