import { Prisma } from '@prisma/client';
import { ActivityRepository } from './activity.repository';
import {
  CreateActivityDtoType,
  UpdateActivityDtoType,
  GetActivitiesDtoType,
  GetActivitiesAdminDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { slugify } from '../../lib/slugify';
import { runHardDelete } from '../../lib/hard-delete';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Match the tags in frontend/src/features. Packages show this name too, so they refresh with it.
const REVALIDATE_TAGS = ['activities', 'packages'];

export class ActivityService {
  constructor(private repository: ActivityRepository) {}

  async create(dto: CreateActivityDtoType) {
    // The page address. It stays the same if the activity is renamed, so links keep working.
    const slug = slugify(dto.name);
    if (!slug) throw new ApiError(400, 'The name needs at least one letter (A-Z) or number');
    if (await this.repository.slugExists(slug)) throw new ApiError(409, 'There is already an activity with this name');
    const sortOrder = dto.sortOrder ?? (await this.repository.nextSortOrder());
    const activity = await this.repository.create({ ...dto, slug, sortOrder });
    void revalidateFrontendTags(REVALIDATE_TAGS);
    return activity;
  }

  async findAllPublic(dto: GetActivitiesDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.ActivityWhereInput = { isActive: true };
    const [items, total] = await Promise.all([
      this.repository.findManyPublic(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findAllAdmin(dto: GetActivitiesAdminDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.ActivityWhereInput = {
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
    const activity = await this.repository.findById(id);
    if (!activity) throw new ApiError(404, 'Activity not found');
    return activity;
  }

  async update(id: string, dto: UpdateActivityDtoType) {
    await this.findById(id);
    const activity = await this.repository.update(id, dto);
    void revalidateFrontendTags(REVALIDATE_TAGS);
    return activity;
  }

  async reorder(ids: string[]) {
    await this.repository.reorder(ids);
    void revalidateFrontendTags(REVALIDATE_TAGS);
  }

  async remove(id: string) {
    await this.findById(id);
    await runHardDelete(
      () => this.repository.delete(id),
      'Packages still use this activity. Move or delete them first, or hide the activity instead.',
    );
    void revalidateFrontendTags(REVALIDATE_TAGS);
  }
}
