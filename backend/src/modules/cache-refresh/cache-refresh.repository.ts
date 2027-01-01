import { CacheRefreshStatus, PrismaClient } from '@prisma/client';

const WAITING: CacheRefreshStatus[] = ['PENDING', 'CONFIRMING'];

export class CacheRefreshRepository {
  constructor(private prisma: PrismaClient) {}

  create(tags: string[], paths: string[]) {
    return this.prisma.cacheRefresh.create({ data: { tags, paths } });
  }

  findDue(now: Date, take: number) {
    return this.prisma.cacheRefresh.findMany({ where: { status: { in: WAITING }, nextAttemptAt: { lte: now } }, orderBy: { createdAt: 'asc' }, take });
  }

  async nextDueAt(): Promise<Date | null> {
    const { _min } = await this.prisma.cacheRefresh.aggregate({ where: { status: { in: WAITING } }, _min: { nextAttemptAt: true } });
    return _min.nextAttemptAt;
  }

  /** Visitors see the change, but it is repeated at `nextAttemptAt`. */
  async markConfirming(ids: string[], finishedAt: Date, nextAttemptAt: Date) {
    await this.prisma.cacheRefresh.updateMany({ where: { id: { in: ids } }, data: { status: 'CONFIRMING', finishedAt, nextAttemptAt, attempts: 0, lastError: null } });
  }

  async markDone(ids: string[]) {
    await this.prisma.cacheRefresh.updateMany({ where: { id: { in: ids } }, data: { status: 'DONE', lastError: null } });
  }

  async markFailedAttempt(id: string, data: { attempts: number; lastError: string; nextAttemptAt: Date } | { attempts: number; lastError: string; status: 'FAILED'; finishedAt: Date }) {
    await this.prisma.cacheRefresh.update({ where: { id }, data });
  }

  async deleteFinishedBefore(date: Date) {
    await this.prisma.cacheRefresh.deleteMany({ where: { status: { notIn: WAITING }, finishedAt: { lt: date } } });
  }

  async summary() {
    const [pending, oldest, lastDone, lastFinished] = await Promise.all([
      this.prisma.cacheRefresh.count({ where: { status: 'PENDING' } }),
      this.prisma.cacheRefresh.findFirst({ where: { status: { in: WAITING } }, orderBy: { attempts: 'desc' } }),
      this.prisma.cacheRefresh.findFirst({ where: { status: { in: ['CONFIRMING', 'DONE'] } }, orderBy: { finishedAt: 'desc' } }),
      this.prisma.cacheRefresh.findFirst({ where: { status: { not: 'PENDING' } }, orderBy: { finishedAt: 'desc' } }),
    ]);
    return { pending, oldest, lastDone, lastFinished };
  }
}
