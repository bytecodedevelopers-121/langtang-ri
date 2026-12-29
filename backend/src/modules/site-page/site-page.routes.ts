import { Router } from 'express';
import { sitePageController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: the published text only.
router.get('/:key', asyncHandler(sitePageController.findPublished));
// For the website's server, which sends the pass that `createPreview` made.
router.get('/:key/preview', asyncHandler(sitePageController.findPreview));

router.get('/:key/edit', authenticate, authorize('read:website'), asyncHandler(sitePageController.findForEditing));
router.get('/:key/history', authenticate, authorize('read:website'), asyncHandler(sitePageController.findHistory));
router.post('/:key/preview', authenticate, authorize('read:website'), asyncHandler(sitePageController.createPreview));
router.put('/:key/draft', authenticate, authorize('update:website'), asyncHandler(sitePageController.saveDraft));
router.post('/:key/discard', authenticate, authorize('update:website'), asyncHandler(sitePageController.discardDraft));
router.post('/:key/history/:revisionId/restore', authenticate, authorize('update:website'), asyncHandler(sitePageController.restore));
router.post('/:key/publish', authenticate, authorize('publish:website'), asyncHandler(sitePageController.publish));

export default router;
