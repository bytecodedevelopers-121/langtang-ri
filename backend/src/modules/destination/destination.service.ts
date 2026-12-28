import { Prisma } from '@prisma/client';
import { DestinationRepository } from './destination.repository';
import {
  CreateDestinationDtoType,
  UpdateDestinationDtoType,
  GetDestinationsDtoType,
  GetDestinationsAdminDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { slugify } from '../../lib/slugify';
import { runHardDelete } from '../../lib/hard-delete';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Match the tags in frontend/src/features. Packages show this name too, so they refresh with it.
const REVALIDATE_TAGS = ['destinations', 'packages'];

export class DestinationService {
  constructor(private repository: DestinationRepository) {}

  async create(dto: CreateDestinationDtoType) {
    // The page address. It stays the same if the destination is renamed, so links keep working.
    const slug = slugify(dto.name);
    if (!slug) throw new ApiError(400, 'The name needs at least one letter (A-Z) or number');
    if (await this.repository.slugExists(slug)) throw new ApiError(409, 'There is already a destination with this name');
    const sortOrder = dto.sortOrder ?? (await this.repository.nextSortOrder());
    const destination = await this.repository.create({ ...dto, slug, sortOrder });
    void revalidateFrontendTags(REVALIDATE_TAGS);
    return destination;
  }

  async findAllPublic(dto: GetDestinationsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.DestinationWhereInput = { isActive: true };
    const [items, total] = await Promise.all([
      this.repository.findManyPublic(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findAllAdmin(dto: GetDestinationsAdminDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.DestinationWhereInput = {
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.search ? { name: { contains: dto.search, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await Promise.all([
      this.repository.findMany(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findById(id: string) {
    const destination = await this.repository.findById(id);
    if (!destination) throw new ApiError(404, 'Destination not found');
    return destination;
  }

  async update(id: string, dto: UpdateDestinationDtoType) {
    await this.findById(id);
    const destination = await this.repository.update(id, dto);
    void revalidateFrontendTags(REVALIDATE_TAGS);
    return destination;
  }

  async reorder(ids: string[]) {
    await this.repository.reorder(ids);
    void revalidateFrontendTags(REVALIDATE_TAGS);
  }

  async remove(id: string) {
    await this.findById(id);
    await runHardDelete(
      () => this.repository.delete(id),
      'Packages still use this destination. Move or delete them first, or hide the destination instead.',
    );
    void revalidateFrontendTags(REVALIDATE_TAGS);
  }
}
