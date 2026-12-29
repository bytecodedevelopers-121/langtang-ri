import { AttachmentRole, Prisma, PrismaClient } from '@prisma/client';
import { findAttachmentImagePaths } from '../../lib/attachment-images';
import { deleteOwnedRows } from '../../lib/hard-delete';
import { redirectMovedPage } from '../redirect-manager/moved-page';

const OWNER_TYPE = 'blog';

const blogInclude = {
  authors: true,
  categories: true,
  tags: true,
} satisfies Prisma.BlogInclude;

// What visitors may see. Authors are named only: their email addresses are private.
const PUBLIC_FIELDS = {
  id: true,
  title: true,
  abstract: true,
  content: true,
  blogDate: true,
  updatedAt: true,
  isFeatured: true,
  authors: { select: { name: true } },
  categories: { where: { isActive: true, deletedAt: null }, select: { title: true }, orderBy: [{ categoryOrder: 'asc' }, { title: 'asc' }] },
} satisfies Prisma.BlogSelect;

// `id` last so posts from the same day never swap between pages.
const NEWEST_FIRST: Prisma.BlogOrderByWithRelationInput[] = [{ blogDate: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }];

export interface BlogCoreFields {
  title: string;
  abstract?: string | null;
  content: string;
  blogDate: Date;
  isActive?: boolean;
  isFeatured?: boolean;
}

export interface BlogRelationFields {
  authorIds?: string[];
  categoryIds?: string[];
  tagIds?: string[];
}

export interface BlogSeoFields {
  slug?: string;
  metaTitle?: string | null;
  metaKeywords?: string | null;
  metaDescription?: string | null;
}

export type BlogCreateData = BlogCoreFields & BlogRelationFields & BlogSeoFields;
export type BlogUpdateData = Partial<BlogCoreFields> & BlogRelationFields & BlogSeoFields;

const toConnect = (ids?: string[]) => (ids ? { connect: ids.map((id) => ({ id })) } : undefined);
const toSet = (ids?: string[]) => (ids ? { set: ids.map((id) => ({ id })) } : undefined);

export class BlogRepository {
  constructor(private prisma: PrismaClient) {}

  private async attachSeo(blogId: string) {
    const [urlInfo, meta] = await Promise.all([
      this.prisma.urlInfo.findUnique({ where: { ownerType_ownerId: { ownerType: OWNER_TYPE, ownerId: blogId } } }),
      this.prisma.meta.findUnique({ where: { ownerType_ownerId: { ownerType: OWNER_TYPE, ownerId: blogId } } }),
    ]);
    return { urlInfo, meta };
  }

  private async withSeo<T extends { id: string }>(blog: T) {
    const { urlInfo, meta } = await this.attachSeo(blog.id);
    return { ...blog, slug: urlInfo?.urlSlug ?? null, meta };
  }

  async create(data: BlogCreateData) {
    const blog = await this.prisma.$transaction(async (tx) => {
      const created = await tx.blog.create({
        data: {
          title: data.title,
          abstract: data.abstract ?? null,
          content: data.content,
          blogDate: data.blogDate,
          isActive: data.isActive ?? true,
          isFeatured: data.isFeatured ?? false,
          authors: toConnect(data.authorIds),
          categories: toConnect(data.categoryIds),
          tags: toConnect(data.tagIds),
        },
        include: blogInclude,
      });

      if (data.slug) {
        await tx.urlInfo.create({
          data: { ownerType: OWNER_TYPE, ownerId: created.id, urlSlug: data.slug, urlTitle: data.title },
        });
      }

      if (data.metaTitle || data.metaKeywords || data.metaDescription) {
        await tx.meta.create({
          data: {
            ownerType: OWNER_TYPE,
            ownerId: created.id,
            metaTitle: data.metaTitle ?? null,
            metaKeywords: data.metaKeywords ?? null,
            metaDescription: data.metaDescription ?? null,
          },
        });
      }

      return created;
    });

    return this.withSeo(blog);
  }

  async update(id: string, data: BlogUpdateData) {
    const blog = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.blog.update({
        where: { id },
        data: {
          title: data.title,
          abstract: data.abstract,
          content: data.content,
          blogDate: data.blogDate,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          authors: toSet(data.authorIds),
          categories: toSet(data.categoryIds),
          tags: toSet(data.tagIds),
        },
        include: blogInclude,
      });

      if (data.slug) {
        const before = await tx.urlInfo.findUnique({ where: { ownerType_ownerId: { ownerType: OWNER_TYPE, ownerId: id } } });
        if (before?.urlSlug && before.urlSlug !== data.slug) await redirectMovedPage(tx, `/blog/${before.urlSlug}`, `/blog/${data.slug}`);
        await tx.urlInfo.upsert({
          where: { ownerType_ownerId: { ownerType: OWNER_TYPE, ownerId: id } },
          create: { ownerType: OWNER_TYPE, ownerId: id, urlSlug: data.slug, urlTitle: data.title ?? updated.title },
          update: { urlSlug: data.slug, urlTitle: data.title },
        });
      }

      if (data.metaTitle !== undefined || data.metaKeywords !== undefined || data.metaDescription !== undefined) {
        await tx.meta.upsert({
          where: { ownerType_ownerId: { ownerType: OWNER_TYPE, ownerId: id } },
          create: {
            ownerType: OWNER_TYPE,
            ownerId: id,
            metaTitle: data.metaTitle ?? null,
            metaKeywords: data.metaKeywords ?? null,
            metaDescription: data.metaDescription ?? null,
          },
          update: {
            metaTitle: data.metaTitle,
            metaKeywords: data.metaKeywords,
            metaDescription: data.metaDescription,
          },
        });
      }

      return updated;
    });

    return this.withSeo(blog);
  }

  async findById(id: string) {
    const blog = await this.prisma.blog.findUnique({ where: { id }, include: blogInclude });
    return blog ? this.withSeo(blog) : null;
  }

  async findManyPublic(where: Prisma.BlogWhereInput, options: { skip: number; take: number }) {
    const blogs = await this.prisma.blog.findMany({ where, select: PUBLIC_FIELDS, orderBy: NEWEST_FIRST, ...options });
    const urls = await this.prisma.urlInfo.findMany({
      where: { ownerType: OWNER_TYPE, ownerId: { in: blogs.map(({ id }) => id) } },
      select: { ownerId: true, urlSlug: true },
    });
    const slugs = new Map(urls.map(({ ownerId, urlSlug }) => [ownerId, urlSlug]));
    return blogs.map((blog) => ({ ...blog, slug: slugs.get(blog.id) ?? null }));
  }

  async findPublicBySlug(slug: string, extraWhere: Prisma.BlogWhereInput) {
    const urlInfo = await this.prisma.urlInfo.findFirst({ where: { ownerType: OWNER_TYPE, urlSlug: slug } });
    if (!urlInfo) return null;
    const blog = await this.prisma.blog.findFirst({ where: { id: urlInfo.ownerId, ...extraWhere }, select: PUBLIC_FIELDS });
    if (!blog) return null;
    const meta = await this.prisma.meta.findUnique({
      where: { ownerType_ownerId: { ownerType: OWNER_TYPE, ownerId: blog.id } },
      select: { metaTitle: true, metaDescription: true },
    });
    return { ...blog, slug, meta };
  }

  async slugExists(slug: string, excludeId?: string) {
    const urlInfo = await this.prisma.urlInfo.findFirst({ where: { ownerType: OWNER_TYPE, urlSlug: slug } });
    return !!urlInfo && urlInfo.ownerId !== excludeId;
  }

  async findMany(where: Prisma.BlogWhereInput, options?: { skip?: number; take?: number }) {
    const blogs = await this.prisma.blog.findMany({
      where,
      include: blogInclude,
      orderBy: NEWEST_FIRST,
      ...options,
    });
    return Promise.all(blogs.map((b) => this.withSeo(b)));
  }

  async count(where: Prisma.BlogWhereInput) {
    return this.prisma.blog.count({ where });
  }

  // Card/listing photo: the admin's "Thumbnail" (FEATURED), falling back to the banner when only that exists.
  findFeaturedImagePaths(blogIds: string[]): Promise<Map<string, string>> {
    return findAttachmentImagePaths(this.prisma, OWNER_TYPE, blogIds, [
      AttachmentRole.FEATURED,
      AttachmentRole.SINGLE_BANNER,
    ]);
  }

  // Post-page hero: the admin's "Banner Image" (SINGLE_BANNER), falling back to the thumbnail when only that exists.
  findBannerImagePaths(blogIds: string[]): Promise<Map<string, string>> {
    return findAttachmentImagePaths(this.prisma, OWNER_TYPE, blogIds, [
      AttachmentRole.SINGLE_BANNER,
      AttachmentRole.FEATURED,
    ]);
  }

  // Which posts have a real wide banner rather than only a thumbnail.
  async findWideBannerBlogIds(blogIds: string[]): Promise<Set<string>> {
    if (blogIds.length === 0) return new Set();
    const banners = await this.prisma.attachment.findMany({
      where: { ownerType: OWNER_TYPE, ownerId: { in: blogIds }, role: AttachmentRole.SINGLE_BANNER },
      select: { ownerId: true },
    });
    return new Set(banners.map((b) => b.ownerId));
  }

  async softDelete(id: string) {
    return this.prisma.blog.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async restore(id: string) {
    return this.prisma.blog.update({ where: { id }, data: { deletedAt: null } });
  }

  async hardDelete(id: string) {
    return this.prisma.$transaction(async (tx) => {
      await deleteOwnedRows(tx, OWNER_TYPE, [id]);
      return tx.blog.delete({ where: { id } });
    });
  }
}
