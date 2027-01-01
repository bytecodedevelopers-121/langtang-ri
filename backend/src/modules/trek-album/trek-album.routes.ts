import { Router } from 'express';
import { trekAlbumController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import { verifyCaptcha } from '../../common/guards/captcha.guard';
import asyncHandler from '../../common/utils/asyncHandler';
import { uploadAlbumPhotos } from '../../config/multer';
import { albumLimiter } from '../../config/rate-limit';

const router = Router();

// Public: only published albums, and only the fields the site shows.
router.get('/', asyncHandler(trekAlbumController.findAllPublic));
// The captcha comes after the upload, because its token is one of the form's fields.
router.post('/', albumLimiter, uploadAlbumPhotos.array('photos'), verifyCaptcha, asyncHandler(trekAlbumController.create));

router.get('/admin/all', authenticate, authorize('read:album'), asyncHandler(trekAlbumController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:album'), asyncHandler(trekAlbumController.findById));

router.patch('/:id', authenticate, authorize('update:album'), asyncHandler(trekAlbumController.update));
router.delete('/:id/photos/:photoId', authenticate, authorize('update:album'), asyncHandler(trekAlbumController.removePhoto));
router.delete('/:id', authenticate, authorize('delete:album'), asyncHandler(trekAlbumController.remove));

export default router;
