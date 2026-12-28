import { AttachmentRole, PrismaClient } from '@prisma/client';

export interface AttachmentCreateData {
  mediaId: string;
  ownerType: string;
  ownerId: string;
  role: AttachmentRole;
  sortOrder: number;
  reelUrl?: string;
  shortDescription?: string;
  contentUrl?: string;
  isFeatured?: boolean;
}

export class AttachmentRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: AttachmentCreateData) {
    return this.prisma.attachment.create({ data, include: { media: true } });
  }

  async findById(id: string) {
    return this.prisma.attachment.findUnique({ where: { id }, include: { media: true } });
  }

  async findByOwner(ownerType: string, ownerId: string, role?: AttachmentRole) {
    return this.prisma.attachment.findMany({
      where: { ownerType, ownerId, ...(role ? { role } : {}) },
      include: { media: true },
      // `createdAt` breaks ties so the first photo of a role is stable.
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async maxSortOrder(ownerType: string, ownerId: string, role: AttachmentRole): Promise<number> {
    const top = await this.prisma.attachment.findFirst({
      where: { ownerType, ownerId, role },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });
    return top?.sortOrder ?? -1;
  }

  async deleteByOwnerRole(ownerType: string, ownerId: string, role: AttachmentRole) {
    return this.prisma.attachment.deleteMany({ where: { ownerType, ownerId, role } });
  }

  async delete(id: string) {
    return this.prisma.attachment.delete({ where: { id } });
  }

  async reorder(ids: string[]) {
    return this.prisma.$transaction(ids.map((id, index) => this.prisma.attachment.update({ where: { id }, data: { sortOrder: index } })));
  }
}
