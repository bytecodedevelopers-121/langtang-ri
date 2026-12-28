import { Router } from 'express';
import { filesController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import asyncHandler from '../../common/utils/asyncHandler';
import { uploadAvatar } from '../../config/multer';

const router = Router();

// Any signed-in user may upload their own avatar. Content images go through /media/upload.
router.post('/avatar', authenticate, uploadAvatar.single('file'), asyncHandler(filesController.uploadAvatar));

export default router;
