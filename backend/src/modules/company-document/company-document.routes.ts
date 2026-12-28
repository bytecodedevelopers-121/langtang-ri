import { Router } from 'express';
import { companyDocumentController } from '../../config/container';
import { authenticate } from '../../common/guards/jwt.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: only active documents, and only the fields the site shows.
router.get('/', asyncHandler(companyDocumentController.findAllPublic));

router.get('/admin/all', authenticate, authorize('read:document'), asyncHandler(companyDocumentController.findAllAdmin));
router.get('/admin/:id', authenticate, authorize('read:document'), asyncHandler(companyDocumentController.findById));

router.post('/', authenticate, authorize('create:document'), asyncHandler(companyDocumentController.create));
router.put('/order', authenticate, authorize('update:document'), asyncHandler(companyDocumentController.reorder));
router.patch('/:id', authenticate, authorize('update:document'), asyncHandler(companyDocumentController.update));
router.delete('/:id', authenticate, authorize('delete:document'), asyncHandler(companyDocumentController.remove));

export default router;
