import { Router } from 'express';
import { activityController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: only active activities, and only the fields the site shows.
router.get('/', asyncHandler(activityController.findAllPublic));

router.get('/admin/all', authenticate, authorize('read:activity'), asyncHandler(activityController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:activity'), asyncHandler(activityController.findById));

router.post('/', authenticate, authorize('create:activity'), asyncHandler(activityController.create));
router.put('/order', authenticate, authorize('update:activity'), asyncHandler(activityController.reorder));
router.patch('/:id', authenticate, authorize('update:activity'), asyncHandler(activityController.update));
router.delete('/:id', authenticate, authorize('delete:activity'), asyncHandler(activityController.remove));

export default router;
