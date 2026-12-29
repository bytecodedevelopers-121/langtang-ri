import { z } from 'zod';

export const CheckPromoCodeDto = z.object({ code: z.string().trim().min(1).max(40) });
