import { BookingStatus, PaymentMethod } from '@prisma/client';
import { z } from 'zod';

const optionalText = (max: number) => z.string().trim().max(max).nullish().transform((text) => text || null);

export const GetBookingsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  /** Reference, name, email, phone or package name. */
  search: z.string().trim().max(200).optional(),
  status: z.enum(BookingStatus).optional(),
  payment: z.enum(['unpaid', 'partial', 'paid']).optional(),
  /** On a group departure, or a private trip. */
  date: z.enum(['group', 'own']).optional(),
  packageId: z.string().optional(),
  couponId: z.string().optional(),
  startDate: z.iso.date().optional(),
});
export type GetBookingsDtoType = z.infer<typeof GetBookingsDto>;

export const UpdateBookingDto = z.object({
  status: z.enum(BookingStatus).optional(),
  staffNotes: z.string().trim().max(5000).nullable().transform((text) => text || null).optional(),
});
export type UpdateBookingDtoType = z.infer<typeof UpdateBookingDto>;

export const RecordPaymentDto = z.object({
  amount: z.number().positive().max(99_999_999).multipleOf(0.01),
  method: z.enum(PaymentMethod),
  paidAt: z.iso.date(),
  reference: optionalText(120),
  note: optionalText(500),
});
export type RecordPaymentDtoType = z.infer<typeof RecordPaymentDto>;

export const CreateInvoiceDto = z.object({ note: optionalText(1000) });
export type CreateInvoiceDtoType = z.infer<typeof CreateInvoiceDto>;
