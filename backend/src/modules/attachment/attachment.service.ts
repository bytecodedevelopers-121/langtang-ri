import { AttachmentRole } from '@prisma/client';
import { AttachmentRepository } from './attachment.repository';
import { MediaRepository } from '../media/media.repository';
import { CreateAttachmentDtoType, GetAttachmentsDtoType, ReorderAttachmentsDtoType } from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Roles that hold a single image per (ownerType, ownerId) — attaching a new
// one replaces whatever was there. Everything else (GALLERY, CAROUSEL, REEL)
// is an ordered list that a new attachment appends to.
const SINGULAR_ROLES = new Set<AttachmentRole>([
  AttachmentRole.AVATAR,
  AttachmentRole.BANNER,
  AttachmentRole.SINGLE_BANNER,
  AttachmentRole.FEATURED,
  AttachmentRole.MAP,
]);

/** A post's photos are saved apart from the post, so changing one must refresh the website too. */
function refreshWebsite(ownerType: string) {
  if (ownerType === 'blog') void revalidateFrontendTags(['blogs']);
}

export class AttachmentService {
  constructor(
    private repository: AttachmentRepository,
    private mediaRepository: MediaRepository,
  ) {}

  async attach(dto: CreateAttachmentDtoType) {
    const media = await this.mediaRepository.findById(dto.mediaId);
    if (!media) throw ApiError.notFound('Media not found');

    if (SINGULAR_ROLES.has(dto.role)) {
      await this.repository.deleteByOwnerRole(dto.ownerType, dto.ownerId, dto.role);
      const created = await this.repository.create({ ...dto, sortOrder: 0 });
      refreshWebsite(dto.ownerType);
      return created;
    }

    const sortOrder = (await this.repository.maxSortOrder(dto.ownerType, dto.ownerId, dto.role)) + 1;
    return this.repository.create({ ...dto, sortOrder });
  }

  async findByOwner(dto: GetAttachmentsDtoType) {
    return this.repository.findByOwner(dto.ownerType, dto.ownerId, dto.role);
  }

  async detach(id: string) {
    const attachment = await this.repository.findById(id);
    if (!attachment) throw ApiError.notFound('Attachment not found');
    await this.repository.delete(id);
    refreshWebsite(attachment.ownerType);
  }

  async reorder(dto: ReorderAttachmentsDtoType) {
    await this.repository.reorder(dto.ids);
  }
}
