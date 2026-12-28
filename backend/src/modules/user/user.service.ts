// src/modules/user/user.service.ts
import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { UserRepository } from './user.repository';
import { RoleRepository } from '../role/role.repository';
import {
  CreateUserDtoType,
  UpdateUserDtoType,
  UpdateProfileDtoType,
  ChangePasswordDtoType,
  ResetPasswordDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { assertWithinPrivilege } from '../../common/privilege';
import { AuthUserPayload } from '../../common/guards/jwt.guard';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserListQuery, UserResponse } from './types';

export class UserService {
  constructor(
    private repository: UserRepository,
    private roleRepository: RoleRepository,
  ) {}

  private async assertCanManage(actor: AuthUserPayload, targetId: string) {
    const access = await this.repository.findAccess(targetId);
    if (!access) throw new ApiError(404, 'User not found');
    if (access.isSuperAdmin && !actor.isSuperAdmin) {
      throw new ApiError(403, 'Only a super admin can manage a super admin');
    }
    assertWithinPrivilege(actor, access.permissions);
  }

  private async assertCanAssignRole(actor: AuthUserPayload, roleId: string) {
    const role = await this.roleRepository.findById(roleId);
    if (!role) throw new ApiError(404, 'Role not found');
    assertWithinPrivilege(actor, role.permissions.map((p) => p.name));
  }

  private assertNotSelf(actor: AuthUserPayload, id: string) {
    if (actor.userId === id) throw new ApiError(400, 'You cannot do this to your own account');
  }

  async create(dto: CreateUserDtoType, actor: AuthUserPayload) {
    const existing = await this.repository.findByEmail(dto.email);
    if (existing) throw new ApiError(409, 'A user with this email already exists');

    await this.assertCanAssignRole(actor, dto.roleId);

    return this.repository.create({
      email: dto.email,
      password: dto.password,
      firstName: dto.firstName,
      lastName: dto.lastName,
      roleId: dto.roleId,
    });
  }

  async findAll(query: UserListQuery): Promise<PaginationDto<UserResponse>> {
    const where: Prisma.UserWhereInput = {
      ...(query.roleId ? { roleId: query.roleId } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    };
    const pagination = new PaginationQueryDto({ page: query.page, perPage: query.limit });

    const [items, total] = await Promise.all([
      this.repository.findAll(where, { skip: pagination.skip, take: pagination.take }),
      this.repository.count(where),
    ]);

    return PaginationDto.create({
      items,
      page: pagination.page,
      perPage: pagination.perPage,
      total,
    });
  }

  async findById(id: string) {
    const target = await this.repository.findById(id);
    if (!target) throw new ApiError(404, 'User not found');

    return target;
  }

  async update(id: string, dto: UpdateUserDtoType, actor: AuthUserPayload) {
    await this.assertCanManage(actor, id);
    if (dto.roleId) await this.assertCanAssignRole(actor, dto.roleId);
    const target = await this.repository.findById(id);
    if (!target) throw new ApiError(404, 'User not found');

    return this.repository.update(id, dto);
  }

  async activate(id: string, actor: AuthUserPayload) {
    await this.assertCanManage(actor, id);
    const target = await this.repository.findById(id);
    if (!target) throw new ApiError(404, 'User not found');

    return this.repository.update(id, { isActive: true });
  }

  async deactivate(id: string, actor: AuthUserPayload) {
    this.assertNotSelf(actor, id);
    await this.assertCanManage(actor, id);
    const target = await this.repository.findById(id);
    if (!target) throw new ApiError(404, 'User not found');

    return this.repository.update(id, { isActive: false });
  }

  async remove(id: string, actor: AuthUserPayload) {
    this.assertNotSelf(actor, id);
    await this.assertCanManage(actor, id);
    const target = await this.repository.findById(id);
    if (!target) throw new ApiError(404, 'User not found');

    await this.repository.delete(id);
  }

  async restore(id: string, actor: AuthUserPayload) {
    await this.assertCanManage(actor, id);
    const target = await this.repository.findByIdWithDeleted(id);
    if (!target) throw new ApiError(404, 'User not found');
    if (!target.deletedAt) throw new ApiError(400, 'User is not deleted');

    return this.repository.restore(id);
  }

  async getDeleted(user: AuthUserPayload) {
    if (!user.isSuperAdmin) throw new ApiError(403, 'Only super admins can view deleted users');
    return this.repository.findDeleted();
  }

  async resetPassword(id: string, dto: ResetPasswordDtoType, actor: AuthUserPayload) {
    await this.assertCanManage(actor, id);
    const target = await this.repository.findById(id);
    if (!target) throw new ApiError(404, 'User not found');

    const hashedPassword = await bcrypt.hash(dto.newPassword, 12);
    return this.repository.updatePassword(id, hashedPassword);
  }

  async updateProfile(userId: string, dto: UpdateProfileDtoType) {
    return this.repository.update(userId, dto);
  }

  async changePassword(userId: string, dto: ChangePasswordDtoType) {
    const target = await this.repository.findByIdWithPassword(userId);
    if (!target) throw new ApiError(404, 'User not found');

    const isValid = await bcrypt.compare(dto.currentPassword, target.password);
    if (!isValid) throw new ApiError(401, 'Current password is incorrect');

    const hashedPassword = await bcrypt.hash(dto.newPassword, 12);
    await this.repository.updatePassword(userId, hashedPassword);
  }
}
