import { Router } from 'express';
import { pageSeoController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: the website puts these in its pages.
router.get('/', asyncHandler(pageSeoController.findAll));

// The same permission as publishing: a change is live at once.
router.put('/', authenticate, authorize('publish:website'), asyncHandler(pageSeoController.save));

export default router;
