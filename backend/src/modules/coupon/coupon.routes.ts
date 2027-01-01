import { Router } from 'express';
import { couponController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// All for staff. The website checks a code at POST /booking-options/promo-code.
router.use(authenticate);
router.get('/', authorize('read:coupon'), asyncHandler(couponController.findAll));
router.get('/:id', authorize('read:coupon'), asyncHandler(couponController.findById));
router.post('/', authorize('create:coupon'), asyncHandler(couponController.create));
router.put('/:id', authorize('update:coupon'), asyncHandler(couponController.update));
router.delete('/:id', authorize('delete:coupon'), asyncHandler(couponController.remove));

export default router;
