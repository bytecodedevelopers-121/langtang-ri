import { CompanyDocumentType } from '@prisma/client';
import { z } from 'zod';

export const CreateCompanyDocumentDto = z.object({
  /** Which page it appears on: certificates or awards. */
  type: z.enum(CompanyDocumentType).optional(),
  title: z.string().trim().min(1).max(255),
  imageUrl: z.url({ protocol: /^https?$/ }).max(2000),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type CreateCompanyDocumentDtoType = z.infer<typeof CreateCompanyDocumentDto>;
