import { Prisma } from '@prisma/client';
import { BlogRepository } from './blog.repository';
import { CreateBlogDtoType, UpdateBlogDtoType, GetBlogsDtoType, GetBlogsAdminDtoType } from './dto';
import { ApiError } from '../../common/exceptions/api-error';
import { PaginationDto, PaginationQueryDto } from '../../common/dto/pagination.dto';
import { readingMinutes } from '../../lib/reading-minutes';
import { slugify } from '../../lib/slugify';
import { revalidateFrontendTags } from '../../lib/revalidate-frontend';
import { REDIRECTS_TAG } from '../redirect-manager/moved-page';
import { assertInTrash, runHardDelete } from '../../lib/hard-delete';

const PUBLISHED = { isActive: true, deletedAt: null } satisfies Prisma.BlogWhereInput;

// Matches the tag in frontend/src/features/blogs/api.
function blogTags(slug: string | null | undefined) {
  return ['blogs', ...(slug ? [`blog:${slug}`] : [])];
}

// Matches the frontend's own routes (frontend/src/app/(pages)/blog/[slug]/
// page.tsx, blog/page.tsx) — see revalidate-frontend.ts's own doc comment
// for why `tags` alone doesn't reach a `generateStaticParams`-prerendered
// page's cached HTML.
function blogPaths(slug: string | null | undefined) {
  return ['/blog', ...(slug ? [`/blog/${slug}`] : [])];
}

export class BlogService {
  constructor(private repository: BlogRepository) {}

  private async resolveUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const baseSlug = slugify(base);
    if (!baseSlug) throw new ApiError(400, 'The title or slug needs at least one letter (A-Z) or number');
    let candidate = baseSlug;
    let suffix = 1;

    for (;;) {
      const taken = await this.repository.slugExists(candidate, excludeId);
      if (!taken) return candidate;
      suffix += 1;
      candidate = `${baseSlug}-${suffix}`;
    }
  }

  private async runWrite<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        throw new ApiError(400, 'One or more referenced authors, categories, or tags do not exist');
      }
      throw err;
    }
  }

  async create(dto: CreateBlogDtoType) {
    const slug = await this.resolveUniqueSlug(dto.slug ?? dto.title);

    const blog = await this.runWrite(() =>
      this.repository.create({
        title: dto.title,
        abstract: dto.abstract ?? null,
        content: dto.content,
        blogDate: dto.blogDate,
        isActive: dto.isActive ?? true,
        isFeatured: dto.isFeatured ?? false,
        authorIds: dto.authorIds,
        categoryIds: dto.categoryIds,
        tagIds: dto.tagIds,
        slug,
        metaTitle: dto.metaTitle ?? null,
        metaKeywords: dto.metaKeywords ?? null,
        metaDescription: dto.metaDescription ?? null,
      }),
    );
    void revalidateFrontendTags(blogTags(slug), blogPaths(slug));
    return blog;
  }

  async findAllPublic(dto: GetBlogsDtoType) {
    const { page, perPage, skip, take } = new PaginationQueryDto(dto);
    const where = this.filters(dto, PUBLISHED);
    const [blogs, total] = await Promise.all([this.repository.findManyPublic(where, { skip, take }), this.repository.count(where)]);
    const imagePaths = await this.repository.findFeaturedImagePaths(blogs.map(({ id }) => id));
    // The text itself is left out: a list only needs to know how long it is.
    const items = blogs.map(({ content, ...blog }) => ({ ...blog, readingMinutes: readingMinutes(content), imageUrl: imagePaths.get(blog.id) ?? null }));
    return PaginationDto.create({ items, page, perPage, total });
  }

  async findAllAdmin(dto: GetBlogsAdminDtoType) {
    const where: Prisma.BlogWhereInput = { deletedAt: dto.includeTrashed ? { not: null } : null };
    if (dto.isActive !== undefined) where.isActive = dto.isActive;
    return this.list(dto, where);
  }

  private filters(dto: GetBlogsDtoType, extraWhere: Prisma.BlogWhereInput): Prisma.BlogWhereInput {
    return {
      ...extraWhere,
      ...(dto.search ? { title: { contains: dto.search, mode: 'insensitive' } } : {}),
      ...(dto.categoryId ? { categories: { some: { id: dto.categoryId } } } : {}),
      ...(dto.tagId ? { tags: { some: { id: dto.tagId } } } : {}),
      ...(dto.authorId ? { authors: { some: { id: dto.authorId } } } : {}),
      ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
    };
  }

  private async list(dto: GetBlogsDtoType, extraWhere: Prisma.BlogWhereInput) {
    const pagination = new PaginationQueryDto({ page: dto.page, perPage: dto.perPage });
    const where = this.filters(dto, extraWhere);

    const [items, total] = await Promise.all([
      this.repository.findMany(where, { skip: pagination.skip, take: pagination.take }),
      this.repository.count(where),
    ]);

    // `imageUrl` is still the raw storage path here; the controller makes it absolute.
    const ids = items.map((item) => item.id);
    const [imagePaths, wideBannerIds] = await Promise.all([
      this.repository.findFeaturedImagePaths(ids),
      this.repository.findWideBannerBlogIds(ids),
    ]);
    const itemsWithImage = items.map((item) => ({
      ...item,
      imageUrl: imagePaths.get(item.id) ?? null,
      imageIsWideBanner: wideBannerIds.has(item.id),
    }));

    return PaginationDto.create({ items: itemsWithImage, page: pagination.page, perPage: pagination.perPage, total });
  }

  async findPublicBySlug(slug: string) {
    const blog = await this.repository.findPublicBySlug(slug, PUBLISHED);
    if (!blog) throw new ApiError(404, 'Blog not found');
    const [imagePaths, bannerPaths] = await Promise.all([
      this.repository.findFeaturedImagePaths([blog.id]),
      this.repository.findBannerImagePaths([blog.id]),
    ]);
    return {
      ...blog,
      readingMinutes: readingMinutes(blog.content),
      imageUrl: imagePaths.get(blog.id) ?? null,
      bannerUrl: bannerPaths.get(blog.id) ?? null,
    };
  }

  async findById(id: string) {
    const blog = await this.repository.findById(id);
    if (!blog || blog.deletedAt) throw new ApiError(404, 'Blog not found');
    return blog;
  }

  async update(id: string, dto: UpdateBlogDtoType) {
    const existing = await this.findById(id);
    const slug = dto.slug || dto.title ? await this.resolveUniqueSlug(dto.slug ?? dto.title!, id) : undefined;

    const updated = await this.runWrite(() => this.repository.update(id, { ...dto, slug }));
    const slugs = [...new Set([existing.slug, updated.slug].filter(Boolean))] as string[];
    void revalidateFrontendTags(
      ['blogs', ...slugs.map((s) => `blog:${s}`), ...(slugs.length > 1 ? [REDIRECTS_TAG] : [])],
      ['/blog', ...slugs.map((s) => `/blog/${s}`)],
    );
    return updated;
  }

  async remove(id: string) {
    const existing = await this.findById(id);
    await this.repository.softDelete(id);
    void revalidateFrontendTags(blogTags(existing.slug), blogPaths(existing.slug));
  }

  async restore(id: string) {
    const blog = await this.repository.findById(id);
    if (!blog) throw new ApiError(404, 'Blog not found');
    await this.repository.restore(id);
    void revalidateFrontendTags(blogTags(blog.slug), blogPaths(blog.slug));
  }

  async hardDelete(id: string) {
    assertInTrash(await this.repository.findById(id), 'Blog');
    await runHardDelete(() => this.repository.hardDelete(id));
  }
}
