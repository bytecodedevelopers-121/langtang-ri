import { Prisma } from '@prisma/client';
import { CompanyDocumentRepository } from './company-document.repository';
import {
  CreateCompanyDocumentDtoType,
  UpdateCompanyDocumentDtoType,
  GetCompanyDocumentsDtoType,
  GetCompanyDocumentsAdminDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Matches the tag in frontend/src/features/company-documents/api.
const REVALIDATE_TAG = 'company-documents';

export class CompanyDocumentService {
  constructor(private repository: CompanyDocumentRepository) {}

  async create(dto: CreateCompanyDocumentDtoType) {
    const document = await this.repository.create({ ...dto, sortOrder: dto.sortOrder ?? (await this.repository.nextSortOrder()) });
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return document;
  }

  async findAllPublic(dto: GetCompanyDocumentsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.CompanyDocumentWhereInput = { deletedAt: null, isActive: true, type: dto.type };
    const [items, total] = await Promise.all([
      this.repository.findManyPublic(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findAllAdmin(dto: GetCompanyDocumentsAdminDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.CompanyDocumentWhereInput = {
      deletedAt: null,
      type: dto.type,
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.search ? { title: { contains: dto.search, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await Promise.all([
      this.repository.findMany(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findById(id: string) {
    const document = await this.repository.findById(id);
    if (!document) throw new ApiError(404, 'Company document not found');
    return document;
  }

  async update(id: string, dto: UpdateCompanyDocumentDtoType) {
    await this.findById(id);
    const document = await this.repository.update(id, dto);
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return document;
  }

  async reorder(ids: string[]) {
    await this.repository.reorder(ids);
    void revalidateFrontendTags([REVALIDATE_TAG]);
  }

  async remove(id: string) {
    await this.findById(id);
    await this.repository.softDelete(id);
    void revalidateFrontendTags([REVALIDATE_TAG]);
  }
}
