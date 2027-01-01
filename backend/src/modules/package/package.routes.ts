import { Router } from 'express';
import { packageController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: only active packages, and only the fields the site shows.
router.get('/', asyncHandler(packageController.findAllPublic));
router.get('/departures', asyncHandler(packageController.findUpcomingDepartures));
router.get('/slug/:slug', asyncHandler(packageController.findBySlugPublic));

router.get('/admin/all', authenticate, authorize('read:package'), asyncHandler(packageController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:package'), asyncHandler(packageController.findById));

router.post('/', authenticate, authorize('create:package'), asyncHandler(packageController.create));
router.post('/:id/duplicate', authenticate, authorize('read:package'), authorize('create:package'), asyncHandler(packageController.duplicate));
router.put('/order', authenticate, authorize('update:package'), asyncHandler(packageController.reorder));
router.patch('/:id', authenticate, authorize('update:package'), asyncHandler(packageController.update));
router.patch('/:id/details', authenticate, authorize('update:package'), asyncHandler(packageController.updateDetails));
router.put('/:id/route', authenticate, authorize('update:package'), asyncHandler(packageController.updateRoute));
router.put('/:id/departures', authenticate, authorize('update:package'), asyncHandler(packageController.replaceDepartures));
router.put('/:id/group-prices', authenticate, authorize('update:package'), asyncHandler(packageController.updateGroupPrices));
router.put('/:id/extras', authenticate, authorize('update:package'), asyncHandler(packageController.updateExtras));
router.put('/:id/trip-maps', authenticate, authorize('update:package'), asyncHandler(packageController.updateTripMaps));
router.delete('/:id', authenticate, authorize('delete:package'), asyncHandler(packageController.remove));

export default router;
