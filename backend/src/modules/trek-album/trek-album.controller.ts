import { Request, Response } from 'express';
import { SuccessResponseDto } from '../../common/dto/success-response.dto';
import { toAbsolutePublicFileUrl } from '../../lib/media';
import { CreateTrekAlbumDto, GetTrekAlbumsAdminDto, GetTrekAlbumsDto, UpdateTrekAlbumDto } from './dto';
import type { TrekAlbumWithPhotos } from './trek-album.repository';
import { TrekAlbumService } from './trek-album.service';

const toMonth = (date: Date | null) => date?.toISOString().slice(0, 7) ?? null;

const toPublicAlbum = (req: Request, { id, name, country, trekName, trekMonth, story, photos }: TrekAlbumWithPhotos) => ({
  id,
  name,
  country,
  trekName,
  trekMonth: toMonth(trekMonth),
  story,
  photos: photos.map(({ path, caption }) => ({ url: toAbsolutePublicFileUrl(req, path), caption })),
});

const toAdminAlbum = (req: Request, { photos, ...album }: TrekAlbumWithPhotos) => ({
  ...album,
  trekMonth: toMonth(album.trekMonth),
  photos: photos.map(({ id, path, caption }) => ({ id, url: toAbsolutePublicFileUrl(req, path), caption })),
});

export class TrekAlbumController {
  constructor(private service: TrekAlbumService) {}

  // Answers without the photos' addresses, so an album nobody has checked can't be shared from here.
  create = async (req: Request, res: Response) => {
    const dto = CreateTrekAlbumDto.parse(req.body);
    const files = (req.files ?? []) as Express.Multer.File[];
    await this.service.create(dto, files.map(({ buffer }) => buffer), req.ip);

    SuccessResponseDto.created(res, { message: 'Album received', req });
  };

  findAllPublic = async (req: Request, res: Response) => {
    const { items, meta } = await this.service.findAllPublic(GetTrekAlbumsDto.parse(req.query));

    SuccessResponseDto.send(res, { message: 'Albums retrieved successfully', data: { items: items.map((album) => toPublicAlbum(req, album)), meta }, req });
  };

  findAllAdmin = async (req: Request, res: Response) => {
    const { items, meta } = await this.service.findAllAdmin(GetTrekAlbumsAdminDto.parse(req.query));

    SuccessResponseDto.send(res, { message: 'Albums retrieved successfully', data: { items: items.map((album) => toAdminAlbum(req, album)), meta }, req });
  };

  findById = async (req: Request, res: Response) => {
    const album = await this.service.findById(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Album retrieved successfully', data: toAdminAlbum(req, album), req });
  };

  update = async (req: Request, res: Response) => {
    const album = await this.service.update(req.params.id as string, UpdateTrekAlbumDto.parse(req.body));

    SuccessResponseDto.send(res, { message: 'Album updated successfully', data: toAdminAlbum(req, album), req });
  };

  removePhoto = async (req: Request, res: Response) => {
    await this.service.removePhoto(req.params.id as string, req.params.photoId as string);

    SuccessResponseDto.send(res, { message: 'Photo deleted successfully', req });
  };

  remove = async (req: Request, res: Response) => {
    await this.service.remove(req.params.id as string);

    SuccessResponseDto.send(res, { message: 'Album deleted successfully', req });
  };
}
