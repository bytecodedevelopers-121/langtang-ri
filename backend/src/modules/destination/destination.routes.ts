import { Router } from 'express';
import { destinationController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: only active destinations, and only the fields the site shows.
router.get('/', asyncHandler(destinationController.findAllPublic));

router.get('/admin/all', authenticate, authorize('read:destination'), asyncHandler(destinationController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:destination'), asyncHandler(destinationController.findById));

router.post('/', authenticate, authorize('create:destination'), asyncHandler(destinationController.create));
router.put('/order', authenticate, authorize('update:destination'), asyncHandler(destinationController.reorder));
router.patch('/:id', authenticate, authorize('update:destination'), asyncHandler(destinationController.update));
router.delete('/:id', authenticate, authorize('delete:destination'), asyncHandler(destinationController.remove));

export default router;
