import { Router } from 'express';
import { cacheRefreshController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

router.get('/', authenticate, authorize('read:website'), asyncHandler(cacheRefreshController.status));
router.post('/', authenticate, authorize('publish:website'), asyncHandler(cacheRefreshController.refreshAll));

export default router;
