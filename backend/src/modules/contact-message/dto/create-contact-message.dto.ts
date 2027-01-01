import { z } from 'zod';
import { phoneNumber } from '../../../common/dto/zod-helpers';

const text = (max: number) => z.string().trim().min(1).max(max);

export const CreateContactMessageDto = z.object({
  name: text(255),
  email: z.string().trim().pipe(z.email().max(255)),
  type: text(255),
  /** The page it was sent from. */
  url: text(255).startsWith('/'),
  phone: phoneNumber.optional(),
  message: text(3000),
  numberOfTraveller: z.number().int().min(1).max(200).optional(),
});

export type CreateContactMessageDtoType = z.infer<typeof CreateContactMessageDto>;
