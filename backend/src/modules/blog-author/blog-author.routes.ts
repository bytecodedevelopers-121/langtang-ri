import { Router } from 'express';
import { blogAuthorController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public — author bylines render on the public blog.
// Not public: authors' email addresses are in here. The website gets their names with each post.
router.get('/', authenticate, authorize('read:blog'), asyncHandler(blogAuthorController.findAll));
router.get('/:id', authenticate, authorize('read:blog'), asyncHandler(blogAuthorController.findById));

router.post('/', authenticate, authorize('create:blog'), asyncHandler(blogAuthorController.create));
router.patch('/:id', authenticate, authorize('update:blog'), asyncHandler(blogAuthorController.update));
router.delete('/:id', authenticate, authorize('delete:blog'), asyncHandler(blogAuthorController.remove));

export default router;
