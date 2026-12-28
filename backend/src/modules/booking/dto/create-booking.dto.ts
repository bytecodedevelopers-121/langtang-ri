import { z } from 'zod';
import { bookingOptions } from '../booking-options';

const optionalText = (max: number) => z.string().trim().max(max).nullish().transform((text) => text || null);

export const CreateBookingDto = z.object({
  packageSlug: z.string().min(1).max(255),
  startDate: z.iso.date(),
  travelers: z.number().int().min(1).max(bookingOptions.maxTravelers),
  addOnIds: z.array(z.string().max(50)).max(20).transform((ids) => [...new Set(ids)]),
  promoCode: optionalText(40),
  paymentChoice: z.enum(['DEPOSIT', 'FULL']),
  /** The total the traveller was shown. The booking is refused if it isn't the real one. */
  total: z.number().nonnegative(),
  fullName: z.string().trim().min(1).max(150),
  email: z.string().trim().pipe(z.email().max(255)),
  country: z.string().regex(/^[A-Z]{2}$/),
  /** With its country code. */
  phone: z.string().trim().regex(/^\+[0-9 ()-]{6,30}$/),
  whatsapp: optionalText(25),
  notes: optionalText(2000),
  acceptsTerms: z.literal(true),
});

export type CreateBookingDtoType = z.infer<typeof CreateBookingDto>;
