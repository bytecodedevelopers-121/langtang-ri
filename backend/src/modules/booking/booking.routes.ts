import { Router } from 'express';
import { bookingController } from '../../config/container';
import { bookingLimiter } from '../../config/rate-limit';
import { authenticate } from '../../common/guards/jwt.guard';
import { verifyCaptcha } from '../../common/guards/captcha.guard';
import { authorize } from '../../common/guards/permission.guard';
import asyncHandler from '../../common/utils/asyncHandler';

const router = Router();

// Public: the website's booking form.
router.post('/', bookingLimiter, verifyCaptcha, asyncHandler(bookingController.create));

// Everything else is for staff.
router.use(authenticate);
router.get('/', authorize('read:booking'), asyncHandler(bookingController.findAll));
router.get('/departures', authorize('read:booking'), asyncHandler(bookingController.findUpcomingDepartures));
router.get('/:id', authorize('read:booking'), asyncHandler(bookingController.findById));
router.patch('/:id', authorize('update:booking'), asyncHandler(bookingController.update));
router.delete('/:id', authorize('delete:booking'), asyncHandler(bookingController.remove));

router.post('/:id/payments', authorize('create:payment'), asyncHandler(bookingController.recordPayment));
router.delete('/:id/payments/:paymentId', authorize('delete:payment'), asyncHandler(bookingController.removePayment));

router.post('/:id/invoice', authorize('update:booking'), asyncHandler(bookingController.createInvoice));
router.get('/:id/invoice/pdf', authorize('read:booking'), asyncHandler(bookingController.invoicePdf));

export default router;
