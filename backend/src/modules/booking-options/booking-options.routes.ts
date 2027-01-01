import { Router } from 'express';
import { bookingOptionsController, couponController } from '../../config/container';
import { promoCodeLimiter } from '../../config/rate-limit';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: the website's booking form.
router.get('/', asyncHandler(bookingOptionsController.findPublic));
router.post('/promo-code', promoCodeLimiter, asyncHandler(couponController.check));

router.get('/edit', authenticate, authorize('read:booking-options'), asyncHandler(bookingOptionsController.findForEditing));
router.put('/', authenticate, authorize('update:booking-options'), asyncHandler(bookingOptionsController.save));

export default router;
