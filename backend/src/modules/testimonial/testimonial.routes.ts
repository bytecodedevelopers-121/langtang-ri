import { Router } from 'express';
import { testimonialController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: only active testimonials, and only the fields the site shows.
router.get('/', asyncHandler(testimonialController.findAllPublic));

router.get('/admin/all', authenticate, authorize('read:testimonial'), asyncHandler(testimonialController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:testimonial'), asyncHandler(testimonialController.findById));

router.post('/', authenticate, authorize('create:testimonial'), asyncHandler(testimonialController.create));
router.put('/order', authenticate, authorize('update:testimonial'), asyncHandler(testimonialController.reorder));
router.patch('/:id', authenticate, authorize('update:testimonial'), asyncHandler(testimonialController.update));
router.delete('/:id', authenticate, authorize('delete:testimonial'), asyncHandler(testimonialController.remove));

export default router;
