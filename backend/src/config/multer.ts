import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { ApiError } from '../common/exceptions/api-error';

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

const allow =
  (types: string[], label: string) =>
  (_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void => {
    if (types.includes(file.mimetype)) cb(null, true);
    else cb(new ApiError(400, `File type not allowed: ${file.mimetype}. Allowed: ${label}`));
  };

export const uploadAvatar = multer({
  storage: multer.memoryStorage(),
  fileFilter: allow(IMAGE_TYPES, 'JPG, PNG, WebP'),
  limits: { fileSize: 5 * 1024 * 1024 },
});

/** Photos sent by visitors. The website shrinks them first, so few come near the limit. */
export const MAX_ALBUM_PHOTOS = 10;
export const uploadAlbumPhotos = multer({
  storage: multer.memoryStorage(),
  fileFilter: allow(IMAGE_TYPES, 'JPG, PNG, WebP'),
  limits: { fileSize: 10 * 1024 * 1024, files: MAX_ALBUM_PHOTOS, fieldSize: 20 * 1024 },
});

export const uploadMediaLibrary = multer({
  storage: multer.memoryStorage(),
  fileFilter: allow([...IMAGE_TYPES, ...VIDEO_TYPES], 'JPG, PNG, WebP, MP4, WebM, MOV'),
  limits: { fileSize: 60 * 1024 * 1024 },
});
