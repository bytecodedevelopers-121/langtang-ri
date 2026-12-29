import { Prisma } from '@prisma/client';
import { TestimonialRepository } from './testimonial.repository';
import {
  CreateTestimonialDtoType,
  UpdateTestimonialDtoType,
  GetTestimonialsDtoType,
  GetTestimonialsAdminDtoType,
} from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';

// Matches the tag in frontend/src/features/testimonials/api.
const REVALIDATE_TAG = 'testimonials';

const KIND_FILTER = {
  written: { quote: { not: null } },
  video: { videoUrl: { not: null } },
} satisfies Record<string, Prisma.TestimonialWhereInput>;

function assertHasContent(testimonial: { quote?: string | null; videoUrl?: string | null }) {
  if (!testimonial.quote && !testimonial.videoUrl) throw new ApiError(400, 'Add a written review, a video link, or both');
}

/** The database refuses a package that doesn't exist; say so in plain words. */
async function withKnownPackage<T>(save: () => Promise<T>): Promise<T> {
  try {
    return await save();
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
      throw new ApiError(400, 'That package no longer exists. Choose another one.');
    }
    throw err;
  }
}

export class TestimonialService {
  constructor(private repository: TestimonialRepository) {}

  async create(dto: CreateTestimonialDtoType) {
    assertHasContent(dto);
    const sortOrder = dto.sortOrder ?? (await this.repository.nextSortOrder());
    const testimonial = await withKnownPackage(() => this.repository.create({ ...dto, quote: dto.quote || null, sortOrder }));
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return testimonial;
  }

  async findAllPublic(dto: GetTestimonialsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.TestimonialWhereInput = {
      deletedAt: null,
      isActive: true,
      ...(dto.kind ? KIND_FILTER[dto.kind] : {}),
      ...(dto.package ? { package: { slug: dto.package } } : {}),
    };
    const [items, total] = await Promise.all([
      this.repository.findManyPublic(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findAllAdmin(dto: GetTestimonialsAdminDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where: Prisma.TestimonialWhereInput = {
      deletedAt: null,
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.kind ? KIND_FILTER[dto.kind] : {}),
      ...(dto.package ? { package: { slug: dto.package } } : {}),
      ...(dto.search ? { name: { contains: dto.search, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await Promise.all([
      this.repository.findMany(where, { skip, take }),
      this.repository.count(where),
    ]);
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findById(id: string) {
    const testimonial = await this.repository.findById(id);
    if (!testimonial) throw new ApiError(404, 'Testimonial not found');
    return testimonial;
  }

  async update(id: string, dto: UpdateTestimonialDtoType) {
    const existing = await this.findById(id);
    const changes = dto.quote === undefined ? dto : { ...dto, quote: dto.quote || null };
    assertHasContent({ ...existing, ...changes });
    const testimonial = await withKnownPackage(() => this.repository.update(id, changes));
    void revalidateFrontendTags([REVALIDATE_TAG]);
    return testimonial;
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
