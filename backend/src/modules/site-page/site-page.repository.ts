import { Prisma, PrismaClient } from '@prisma/client';
import type { PageContent } from './content';

const person = { select: { firstName: true, lastName: true, email: true } } as const;
const people = { updatedBy: person, publishedBy: person } satisfies Prisma.SitePageInclude;

const json = (content: PageContent) => content as unknown as Prisma.InputJsonValue;

export type SitePageWithPeople = Prisma.SitePageGetPayload<{ include: typeof people }>;

export interface PublishData {
  content: PageContent;
  userId: string;
  /** Kept as the first history entry, so the original text can always be brought back. */
  original: PageContent | null;
  refresh: { tags: string[]; paths: string[] } | null;
}

export class SitePageRepository {
  constructor(private prisma: PrismaClient) {}

  find(key: string) {
    return this.prisma.sitePage.findUnique({ where: { key }, include: people });
  }

  /** Two people opening the page for the first time at once both get the same row. */
  async findOrCreate(key: string, draft: PageContent) {
    return (await this.find(key)) ?? this.prisma.sitePage.upsert({ where: { key }, update: {}, create: { key, draft: json(draft) }, include: people });
  }

  /** False when someone else has saved since `version`. */
  async saveDraft(key: string, version: number, draft: PageContent, userId: string): Promise<boolean> {
    const { count } = await this.prisma.sitePage.updateMany({
      where: { key, version },
      data: { draft: json(draft), version: { increment: 1 }, updatedById: userId },
    });
    return count === 1;
  }

  /** The page, its history entry and the website's refresh are saved together or not at all. */
  publish(key: string, version: number, { content, userId, original, refresh }: PublishData): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const { count } = await tx.sitePage.updateMany({
        where: { key, version },
        data: { draft: json(content), published: json(content), version: { increment: 1 }, publishedAt: now, publishedById: userId, updatedById: userId },
      });
      if (count === 0) return false;
      if (original) {
        await tx.sitePageRevision.create({ data: { pageKey: key, content: json(original), note: 'Original text', createdAt: new Date(now.getTime() - 1000) } });
      }
      await tx.sitePageRevision.create({ data: { pageKey: key, content: json(content), createdAt: now, createdById: userId } });
      if (refresh) await tx.cacheRefresh.create({ data: refresh });
      return true;
    });
  }

  findRevisions(pageKey: string, take: number) {
    return this.prisma.sitePageRevision.findMany({
      where: { pageKey },
      orderBy: { createdAt: 'desc' },
      take,
      select: { id: true, note: true, createdAt: true, createdBy: person },
    });
  }

  findRevision(pageKey: string, id: string) {
    return this.prisma.sitePageRevision.findFirst({ where: { id, pageKey } });
  }
}
