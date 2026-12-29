import { randomUUID } from 'crypto';
import { Prisma } from '@prisma/client';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { mailConfig } from '../../config/mail';
import { sendMail } from '../../lib/mail';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';
import { FilesService } from '../files/files.service';
import { CreateTrekAlbumDtoType, GetTrekAlbumsAdminDtoType, GetTrekAlbumsDtoType, UpdateTrekAlbumDtoType } from './dto';
import { albumAlertEmail } from './trek-album.mail';
import { TrekAlbumRepository } from './trek-album.repository';

const REVALIDATE_TAG = 'trek-albums';

export class TrekAlbumService {
  constructor(
    private repository: TrekAlbumRepository,
    private filesService: FilesService,
  ) {}

  /** From a visitor. Nothing shows on the website until staff publish it. */
  async create({ captions, trekMonth, country, ...dto }: CreateTrekAlbumDtoType, files: Buffer[], ipAddress?: string) {
    if (files.length === 0) throw new ApiError(400, 'Please add at least one photo');

    const saved: { path: string; width: number; height: number }[] = [];
    try {
      // One at a time: decoding ten large photos at once takes too much memory.
      for (const file of files) saved.push(await this.savePhoto(file));
      const album = await this.repository.create({
        ...dto,
        country: country || null,
        trekMonth: trekMonth ? new Date(`${trekMonth}-01`) : null,
        ipAddress: ipAddress ?? null,
        photos: { create: saved.map((photo, index) => ({ ...photo, caption: captions[index] || null, sortOrder: index + 1 })) },
      });
      if (mailConfig.enquiryAdminEmails) void sendMail({ to: mailConfig.enquiryAdminEmails, ...albumAlertEmail(album, saved.length) });
    } catch (err) {
      await this.deleteFiles(saved);
      throw err;
    }
  }

  private async savePhoto(file: Buffer) {
    try {
      const { path, width, height } = await this.filesService.savePublicImage(file, `trek-albums/${randomUUID()}`, 'contentImage');
      return { path, width, height };
    } catch (err) {
      // Disk errors have a code. What is left is a file that only claims to be a photo.
      if (err instanceof ApiError || (err as NodeJS.ErrnoException).code) throw err;
      throw new ApiError(400, 'One of the photos could not be read. Please save it as a JPG and try again.');
    }
  }

  private async deleteFiles(photos: { path: string }[]) {
    await Promise.all(photos.map(({ path }) => this.filesService.deletePublic(path)));
  }

  async findAllPublic(dto: GetTrekAlbumsDtoType) {
    return this.list({ status: 'PUBLISHED' }, dto);
  }

  async findAllAdmin({ search, status, ...dto }: GetTrekAlbumsAdminDtoType) {
    const contains = { contains: search, mode: 'insensitive' as const };
    return this.list({ ...(status ? { status } : {}), ...(search ? { OR: [{ name: contains }, { trekName: contains }] } : {}) }, dto);
  }

  private async list(where: Prisma.TrekAlbumWhereInput, dto: GetTrekAlbumsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const [items, total] = await Promise.all([this.repository.findMany(where, { skip, take }), this.repository.count(where)]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findById(id: string) {
    const album = await this.repository.findById(id);
    if (!album) throw new ApiError(404, 'Album not found');
    return album;
  }

  async update(id: string, dto: UpdateTrekAlbumDtoType) {
    await this.findById(id);
    const album = await this.repository.update(id, dto);
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return album;
  }

  async removePhoto(id: string, photoId: string) {
    const album = await this.findById(id);
    const photo = album.photos.find((item) => item.id === photoId);
    if (!photo) throw new ApiError(404, 'Photo not found');
    if (album.photos.length === 1) throw new ApiError(409, 'An album needs at least one photo. Delete the album instead.');
    await this.repository.deletePhoto(photoId);
    await this.deleteFiles([photo]);
    void revalidateFrontendTags([REVALIDATE_TAG]);
  }

  async remove(id: string) {
    const { photos } = await this.findById(id);
    await this.repository.delete(id);
    await this.deleteFiles(photos);
    void revalidateFrontendTags([REVALIDATE_TAG]);
  }
}
