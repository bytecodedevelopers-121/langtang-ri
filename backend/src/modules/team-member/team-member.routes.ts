import { Router } from 'express';
import { teamMemberController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: only active members, and only the fields the site shows.
router.get('/', asyncHandler(teamMemberController.findAllPublic));

router.get('/admin/all', authenticate, authorize('read:team'), asyncHandler(teamMemberController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:team'), asyncHandler(teamMemberController.findById));

router.post('/', authenticate, authorize('create:team'), asyncHandler(teamMemberController.create));
router.put('/order', authenticate, authorize('update:team'), asyncHandler(teamMemberController.reorder));
router.patch('/:id', authenticate, authorize('update:team'), asyncHandler(teamMemberController.update));
router.delete('/:id', authenticate, authorize('delete:team'), asyncHandler(teamMemberController.remove));

export default router;
