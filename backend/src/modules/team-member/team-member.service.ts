import { Prisma } from '@prisma/client';
import { TeamMemberRepository } from './team-member.repository';
import {
  CreateTeamMemberDtoType,
  UpdateTeamMemberDtoType,
  GetTeamMembersDtoType,
  GetTeamMembersAdminDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Matches the tag in frontend/src/features/team/api.
const REVALIDATE_TAG = 'team-members';

export class TeamMemberService {
  constructor(private repository: TeamMemberRepository) {}

  async create(dto: CreateTeamMemberDtoType) {
    const member = await this.repository.create({ ...dto, sortOrder: dto.sortOrder ?? (await this.repository.nextSortOrder()) });
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return member;
  }

  async findAllPublic(dto: GetTeamMembersDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.TeamMemberWhereInput = { deletedAt: null, isActive: true };
    const [items, total] = await Promise.all([
      this.repository.findManyPublic(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findAllAdmin(dto: GetTeamMembersAdminDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.TeamMemberWhereInput = {
      deletedAt: null,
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
    const member = await this.repository.findById(id);
    if (!member) throw new ApiError(404, 'Team member not found');
    return member;
  }

  async update(id: string, dto: UpdateTeamMemberDtoType) {
    await this.findById(id);
    const member = await this.repository.update(id, dto);
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return member;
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
