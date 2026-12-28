import { Prisma, PrismaClient } from '@prisma/client';

// `id` last so members sharing a sort order never swap between pages.
const ORDER: Prisma.TeamMemberOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }];

export class TeamMemberRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.TeamMemberCreateInput) {
    return this.prisma.teamMember.create({ data });
  }

  update(id: string, data: Prisma.TeamMemberUpdateInput) {
    return this.prisma.teamMember.update({ where: { id }, data });
  }

  findById(id: string) {
    return this.prisma.teamMember.findFirst({ where: { id, deletedAt: null } });
  }

  findMany(where: Prisma.TeamMemberWhereInput, options: { skip: number; take: number }) {
    return this.prisma.teamMember.findMany({ where, orderBy: ORDER, ...options });
  }

  findManyPublic(where: Prisma.TeamMemberWhereInput, options: { skip: number; take: number }) {
    return this.prisma.teamMember.findMany({
      where,
      orderBy: ORDER,
      select: { id: true, name: true, position: true, bio: true, photoUrl: true },
      ...options,
    });
  }

  /** New ones go last. */
  async nextSortOrder() {
    const { _max } = await this.prisma.teamMember.aggregate({ _max: { sortOrder: true } });
    return (_max.sortOrder ?? 0) + 1;
  }

  reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.teamMember.updateMany({ where: { id }, data: { sortOrder: index + 1 } })));
  }

  count(where: Prisma.TeamMemberWhereInput) {
    return this.prisma.teamMember.count({ where });
  }

  softDelete(id: string) {
    return this.prisma.teamMember.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
