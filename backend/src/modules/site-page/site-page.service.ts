import { isDeepStrictEqual } from 'node:util';
import env from '../../config/env';
import { ApiError } from '../../common/exceptions/api-error';
import type { CacheRefreshService } from '../cache-refresh/cache-refresh.service';
import { findProblems, normalise, PAGES, pageTag, type ContentProblem, type PageContent, type PageDefinition } from './content';
import type { SaveDraftDtoType } from './dto';
import { assertPreviewToken, signPreviewToken } from './preview-token';
import type { SitePageRepository, SitePageWithPeople } from './site-page.repository';

const HISTORY_SHOWN = 50;

type Person = { firstName: string | null; lastName: string | null; email: string } | null;
const nameOf = (person: Person) => person && ([person.firstName, person.lastName].filter(Boolean).join(' ') || person.email);

/** `field` is the section and the field in it, e.g. "faq.items.0.question". */
function unfinished(problems: ContentProblem[]): ApiError {
  const error = new ApiError(422, 'Some parts still need your attention before this can go live.');
  error.fieldErrors = problems.map(({ section, field, message }) => ({ field: `${section}.${field}`, message }));
  return error;
}

export class SitePageService {
  constructor(
    private repository: SitePageRepository,
    private cacheRefresh: CacheRefreshService,
  ) {}

  private definition(key: string): PageDefinition {
    const page = Object.hasOwn(PAGES, key) ? PAGES[key] : undefined;
    if (!page) throw new ApiError(404, 'Page not found');
    return page;
  }

  private read(key: string, content: unknown): PageContent {
    return normalise(this.definition(key), content as PageContent);
  }

  /** Until the first publish, the website shows the page's own text, or nothing if that still has to be checked. */
  private live(key: string, page: SitePageWithPeople): PageContent {
    return page.published ? this.read(key, page.published) : this.definition(key).defaults;
  }

  private describe(key: string, page: SitePageWithPeople) {
    const definition = this.definition(key);
    const content = this.read(key, page.draft);
    const isWaiting = Boolean(definition.checkFirst) && !page.published;
    return {
      key,
      title: definition.title,
      path: definition.path,
      version: page.version,
      content,
      // A page that isn't on the website yet can be published as it is.
      hasUnpublishedChanges: isWaiting || !isDeepStrictEqual(content, this.live(key, page)),
      /** What to check before this page goes on the website for the first time. Null once it is there. */
      checkFirst: isWaiting ? (definition.checkFirst ?? null) : null,
      updatedAt: page.updatedAt,
      updatedBy: nameOf(page.updatedBy),
      publishedAt: page.publishedAt,
      publishedBy: nameOf(page.publishedBy),
    };
  }

  private changedMeanwhile() {
    return new ApiError(409, 'Someone else has changed this page since you opened it.');
  }

  async findForEditing(key: string) {
    return this.describe(key, await this.repository.findOrCreate(key, this.definition(key).defaults));
  }

  /** Null until the first publish. */
  async findPublished(key: string): Promise<PageContent | null> {
    this.definition(key);
    const page = await this.repository.find(key);
    return page?.published ? this.read(key, page.published) : null;
  }

  async findPreview(key: string, token: string | undefined): Promise<PageContent> {
    assertPreviewToken(token, key);
    return (await this.findForEditing(key)).content;
  }

  createPreview(key: string) {
    this.definition(key);
    const url = new URL('/api/preview', env.PUBLIC_SITE_URL);
    url.search = new URLSearchParams({ page: key, token: signPreviewToken(key) }).toString();
    return { url: url.href };
  }

  async saveDraft(key: string, { version, content }: SaveDraftDtoType, userId: string) {
    if (!(await this.repository.saveDraft(key, version, this.read(key, content), userId))) throw this.changedMeanwhile();
    return this.findForEditing(key);
  }

  async publish(key: string, version: number, userId: string) {
    const definition = this.definition(key);
    const page = await this.repository.findOrCreate(key, definition.defaults);
    // What is checked must be what goes live, so a newer draft stops here.
    if (page.version !== version) throw this.changedMeanwhile();
    const content = this.read(key, page.draft);
    const problems = findProblems(definition, content);
    if (problems.length > 0) throw unfinished(problems);

    const published = await this.repository.publish(key, version, {
      content,
      userId,
      original: page.published ? null : definition.defaults,
      refresh: this.cacheRefresh.isConfigured ? { tags: [pageTag(key)], paths: [definition.path] } : null,
    });
    if (!published) throw this.changedMeanwhile();
    this.cacheRefresh.runSoon();
    return this.findForEditing(key);
  }

  /** Puts the draft back to what visitors see. */
  async discardDraft(key: string, version: number, userId: string) {
    const page = await this.repository.findOrCreate(key, this.definition(key).defaults);
    if (!(await this.repository.saveDraft(key, version, this.live(key, page), userId))) throw this.changedMeanwhile();
    return this.findForEditing(key);
  }

  async findHistory(key: string) {
    this.definition(key);
    return (await this.repository.findRevisions(key, HISTORY_SHOWN)).map(({ createdBy, ...revision }) => ({ ...revision, createdBy: nameOf(createdBy) }));
  }

  /** Copies an earlier version into the draft. Visitors see it once that is published. */
  async restore(key: string, revisionId: string, version: number, userId: string) {
    this.definition(key);
    const revision = await this.repository.findRevision(key, revisionId);
    if (!revision) throw new ApiError(404, 'That version no longer exists');
    if (!(await this.repository.saveDraft(key, version, this.read(key, revision.content), userId))) throw this.changedMeanwhile();
    return this.findForEditing(key);
  }
}
