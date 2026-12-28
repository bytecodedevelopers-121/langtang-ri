// src/modules/role/role.routes.ts
import { Router } from 'express';
import { roleController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import asyncHandler from '../../common/utils/asyncHandler';
import { authorize } from '../../common/guards/permission.guard';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('create:role'),
  asyncHandler(roleController.create)
);

router.get(
  '/',
  authenticate,
  // The user form needs the role list too
  authorize('read:role', 'create:user', 'update:user'),
  asyncHandler(roleController.findAll)
);

// Must come before '/:id' so it isn't swallowed by the param route.
router.get(
  '/permissions',
  authenticate,
  authorize('read:role'),
  asyncHandler(roleController.getPermissions)
);

router.get(
  '/:id',
  authenticate,
  authorize('read:role'),
  asyncHandler(roleController.findById)
);

router.patch(
  '/:id',
  authenticate,
  authorize('update:role'),
  asyncHandler(roleController.update)
);

export default router;
