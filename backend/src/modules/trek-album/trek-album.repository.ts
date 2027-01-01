import { Prisma, PrismaClient } from '@prisma/client';

const photos = { orderBy: { sortOrder: 'asc' } } satisfies Prisma.TrekAlbum$photosArgs;
const NEWEST_FIRST: Prisma.TrekAlbumOrderByWithRelationInput[] = [{ createdAt: 'desc' }, { id: 'desc' }];

export type TrekAlbumWithPhotos = Prisma.TrekAlbumGetPayload<{ include: { photos: true } }>;

export class TrekAlbumRepository {
  constructor(private prisma: PrismaClient) {}

  create(data: Prisma.TrekAlbumCreateInput) {
    return this.prisma.trekAlbum.create({ data });
  }

  findById(id: string) {
    return this.prisma.trekAlbum.findUnique({ where: { id }, include: { photos } });
  }

  findMany(where: Prisma.TrekAlbumWhereInput, options: { skip: number; take: number }) {
    return this.prisma.trekAlbum.findMany({ where, orderBy: NEWEST_FIRST, include: { photos }, ...options });
  }

  count(where: Prisma.TrekAlbumWhereInput) {
    return this.prisma.trekAlbum.count({ where });
  }

  update(id: string, data: Prisma.TrekAlbumUpdateInput) {
    return this.prisma.trekAlbum.update({ where: { id }, data, include: { photos } });
  }

  delete(id: string) {
    return this.prisma.trekAlbum.delete({ where: { id } });
  }

  deletePhoto(id: string) {
    return this.prisma.trekAlbumPhoto.delete({ where: { id } });
  }
}
