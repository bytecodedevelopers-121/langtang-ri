import type { CacheRefreshRepository } from './cache-refresh.repository';

const BATCH = 100;
const POLL_MS = 60_000;
const FIRST_RETRY_MS = 5_000;
const LONGEST_RETRY_MS = 10 * 60_000;
/** The website's pages also expire by themselves, so after a day a refresh has nothing left to do. */
const GIVE_UP_MS = 24 * 60 * 60_000;
/**
 * Someone may be loading a page at the very moment it is cleared. The website then stores what it had read just before
 * the edit, and would keep it until it expires. By now such a load is over (the website waits at most 8 seconds for this
 * API), so clearing the page once more removes it.
 */
const CONFIRM_AFTER_MS = 10_000;
/** How many pages are loaded at a time after a refresh. */
const WARM_AT_ONCE = 5;
const KEEP_MS = 7 * 24 * 60 * 60_000;

/** Stands for every page. The website turns it into a refresh of all of them. */
export const WHOLE_SITE = '*';

interface Website {
  url: string;
  /** Empty when the website isn't connected. */
  secret: string;
}

/**
 * off: not set up. live: visitors see the latest content. updating: on its way.
 * delayed: the website isn't answering, so it is being tried again.
 */
export type RefreshState = 'off' | 'live' | 'updating' | 'delayed';

/**
 * Tells the website which cached pages are out of date. Every request is stored first and repeated until the website
 * confirms, so a restart or an outage on either side can't leave old content up. Repeating one does no harm, so it
 * doesn't matter if two copies of this API work through the list at once.
 */
export class CacheRefreshService {
  private running: Promise<void> | null = null;
  private again = false;
  private isStarted = false;
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private repository: CacheRefreshRepository,
    private website: Website,
  ) {}

  get isConfigured(): boolean {
    return Boolean(this.website.secret);
  }

  /** Never throws: the edit that caused this has already been saved. */
  request = async (tags: string[], paths: string[] = []): Promise<void> => {
    if (!this.isConfigured) return;
    try {
      await this.repository.create(tags, paths);
    } catch (error) {
      console.error('[cache-refresh] could not be stored', { tags, paths, error });
      return;
    }
    this.runSoon();
  };

  /** For after a transaction that stored its own request. */
  runSoon(): void {
    void this.run();
  }

  /** Works through what is due. Calls made meanwhile share one more round. */
  run(): Promise<void> {
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = this.work().finally(() => {
      this.running = null;
      void this.schedule();
    });
    return this.running;
  }

  private async work(): Promise<void> {
    if (!this.isConfigured) return;
    try {
      do {
        this.again = false;
        await this.sendDue();
      } while (this.again);
    } catch (error) {
      console.error('[cache-refresh] failed', error);
    }
  }

  private async sendDue(): Promise<void> {
    const due = await this.repository.findDue(new Date(), BATCH);
    if (due.length === 0) return;
    const unique = (values: string[]) => [...new Set(values)];

    try {
      await this.send(unique(due.flatMap(({ tags }) => tags)), unique(due.flatMap(({ paths }) => paths)));
    } catch (error) {
      const lastError = (error instanceof Error ? error.message : String(error)).slice(0, 500);
      const now = Date.now();
      for (const { id, attempts: before, createdAt } of due) {
        const attempts = before + 1;
        const wait = Math.min(FIRST_RETRY_MS * 2 ** (attempts - 1), LONGEST_RETRY_MS);
        await this.repository.markFailedAttempt(
          id,
          now - createdAt.getTime() > GIVE_UP_MS
            ? { attempts, lastError, status: 'FAILED', finishedAt: new Date(now) }
            : { attempts, lastError, nextAttemptAt: new Date(now + wait) },
        );
      }
      console.error(`[cache-refresh] ${lastError}. ${due.length} waiting; trying again.`);
      return;
    }
    const idsOf = (status: string) => due.filter((item) => item.status === status).map(({ id }) => id);
    const now = Date.now();
    await this.repository.markConfirming(idsOf('PENDING'), new Date(now), new Date(now + CONFIRM_AFTER_MS));
    await this.repository.markDone(idsOf('CONFIRMING'));
    if (due.length === BATCH) this.again = true;
  }

  private async send(tags: string[], paths: string[]): Promise<void> {
    let response: Response;
    try {
      response = await fetch(new URL('/api/revalidate', this.website.url), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': this.website.secret },
        body: JSON.stringify({ tags, paths }),
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new Error('The website did not answer');
    }
    if (response.status === 401) throw new Error('The website refused the request: REVALIDATION_SECRET differs between the API and the website');
    if (!response.ok) throw new Error(`The website answered with error ${response.status}`);
    await this.warm(paths);
  }

  /**
   * Loads the pages that were just cleared, so they are rebuilt now, while this API is certain to be up, and not when
   * the next visitor comes. The home page is always included because it shows something from almost every list.
   */
  private async warm(paths: string[]): Promise<void> {
    const pages = [...new Set(['/', ...paths.filter((path) => path !== WHOLE_SITE)])];
    for (let i = 0; i < pages.length; i += WARM_AT_ONCE) {
      await Promise.all(
        pages.slice(i, i + WARM_AT_ONCE).map(async (path) => {
          const response = await fetch(new URL(path, this.website.url), { redirect: 'manual', signal: AbortSignal.timeout(20_000) }).catch(() => null);
          await response?.body?.cancel();
          if (!response || response.status >= 500) throw new Error(`The website could not rebuild ${path}${response ? ` (error ${response.status})` : ''}`);
        }),
      );
    }
  }

  async status(): Promise<{ state: RefreshState; pending: number; lastError: string | null; lastRefreshedAt: Date | null }> {
    const { pending, oldest, lastDone, lastFinished } = await this.repository.summary();
    const gaveUp = lastFinished?.status === 'FAILED';
    const state = !this.isConfigured ? 'off' : gaveUp || (oldest && oldest.attempts > 0) ? 'delayed' : pending > 0 ? 'updating' : 'live';
    return { state, pending, lastError: oldest?.lastError ?? (gaveUp ? lastFinished.lastError : null), lastRefreshedAt: lastDone?.finishedAt ?? null };
  }

  /** Also picks up what was left when the API last stopped. */
  start(): void {
    if (!this.isConfigured) {
      const say = process.env.NODE_ENV === 'production' ? console.error : console.log;
      say('[cache-refresh] REVALIDATION_SECRET is not set, so edits reach the website only when its pages expire');
      return;
    }
    this.isStarted = true;
    this.runSoon();
  }

  /** Wakes up when the next one is due. Looks now and then anyway, for those stored by another copy of this API. */
  private async schedule(): Promise<void> {
    if (!this.isStarted) return;
    clearTimeout(this.timer);
    let wait = POLL_MS;
    try {
      await this.repository.deleteFinishedBefore(new Date(Date.now() - KEEP_MS));
      const next = await this.repository.nextDueAt();
      if (next) wait = Math.min(POLL_MS, Math.max(100, next.getTime() - Date.now()));
    } catch (error) {
      console.error('[cache-refresh] could not look for the next one', error);
    }
    // Another round may have started and set its own timer, or this may have been stopped meanwhile.
    clearTimeout(this.timer);
    if (this.isStarted) this.timer = setTimeout(() => this.runSoon(), wait).unref();
  }

  /** Lets the current round finish, so its result is stored before the database closes. */
  async stop(): Promise<void> {
    this.isStarted = false;
    clearTimeout(this.timer);
    await this.running;
  }
}
