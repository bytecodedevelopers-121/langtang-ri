import { CompanyDocumentType } from '@prisma/client';
import { z } from 'zod';
import { booleanQueryParam } from '../../../common/dto/zod-helpers';

export const GetCompanyDocumentsDto = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
  type: z.enum(CompanyDocumentType).default('DOCUMENT'),
});

export type GetCompanyDocumentsDtoType = z.infer<typeof GetCompanyDocumentsDto>;

export const GetCompanyDocumentsAdminDto = GetCompanyDocumentsDto.extend({
  search: z.string().optional(),
  isActive: booleanQueryParam,
});

export type GetCompanyDocumentsAdminDtoType = z.infer<typeof GetCompanyDocumentsAdminDto>;
