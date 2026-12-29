import { z } from 'zod';
import { phoneNumber } from '../../../common/dto/zod-helpers';
import { GROUP_LIMIT } from '../../booking-options/dto';

const optionalText = (max: number) => z.string().trim().max(max).nullish().transform((text) => text || null);

export const CreateBookingDto = z.object({
  /** Optional, for pages that were opened before the website sent it. */
  submissionId: z.string().regex(/^[0-9a-f]{32}$/).optional(),
  packageSlug: z.string().min(1).max(255),
  /** Joining one of the package's own departures, which has a limited number of places. Otherwise a private trip on any date. */
  isGroupDate: z.boolean(),
  startDate: z.iso.date(),
  travelers: z.number().int().min(1).max(GROUP_LIMIT),
  addOnIds: z.array(z.string().max(50)).max(20).transform((ids) => [...new Set(ids)]),
  promoCode: optionalText(40),
  /** One of the deposits on offer, or null to pay in full. */
  depositPercent: z.number().int().nullable(),
  /** The total the traveller was shown. The booking is refused if it isn't the real one. */
  total: z.number().nonnegative(),
  fullName: z.string().trim().min(1).max(150),
  email: z.string().trim().pipe(z.email().max(255)),
  country: z.string().regex(/^[A-Z]{2}$/),
  phone: phoneNumber.startsWith('+'),
  whatsapp: z.union([z.literal(''), phoneNumber]).nullish().transform((phone) => phone || null),
  notes: optionalText(2000),
  acceptsTerms: z.literal(true),
});

export type CreateBookingDtoType = z.infer<typeof CreateBookingDto>;
