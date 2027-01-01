import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import bcrypt from 'bcrypt';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import prisma from '../src/config/prisma';
import { CacheRefreshRepository, CacheRefreshService } from '../src/modules/cache-refresh';
import { SitePageRepository, SitePageService } from '../src/modules/site-page';
import { findProblems, normalise, PAGES, type PageContent } from '../src/modules/site-page/content';

const PASSWORD = 'Correct-horse-1';
const PEOPLE = { editor: ['read:website', 'update:website'], publisher: ['read:website', 'update:website', 'publish:website'], outsider: [] };
type Person = keyof typeof PEOPLE;
const emailOf = (person: string) => `cms-${person}@example.com`;

let server: Server;
let base: string;
const tokens: Record<string, string> = {};
const ids: Record<string, string> = {};

async function call(method: string, url: string, opts: { as?: Person; body?: unknown; headers?: Record<string, string> } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(opts.as ? { Authorization: `Bearer ${tokens[opts.as]}` } : {}),
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      'X-Forwarded-For': '10.1.0.1',
      ...opts.headers,
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function removePeople() {
  await prisma.user.deleteMany({ where: { email: { startsWith: 'cms-' } } });
  await prisma.role.deleteMany({ where: { name: { startsWith: 'cms-' } } });
}

beforeAll(async () => {
  await removePeople();
  const password = await bcrypt.hash(PASSWORD, 4);
  for (const [person, names] of Object.entries(PEOPLE)) {
    const permissions = await Promise.all(
      names.map((name) => {
        const [action, subject] = name.split(':') as [string, string];
        return prisma.permission.upsert({ where: { name }, update: {}, create: { name, action, subject } });
      }),
    );
    const role = await prisma.role.create({ data: { name: `cms-${person}`, permissions: { connect: permissions.map(({ id }) => ({ id })) } } });
    ids[person] = (await prisma.user.create({ data: { email: emailOf(person), password, roleId: role.id, firstName: 'Test', lastName: person } })).id;
  }
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  for (const person of Object.keys(PEOPLE)) {
    tokens[person] = (await call('POST', '/auth/login', { body: { email: emailOf(person), password: PASSWORD } })).body.data.accessToken;
  }
});

beforeEach(async () => {
  await prisma.sitePage.deleteMany();
  await prisma.cacheRefresh.deleteMany();
});

afterAll(async () => {
  await prisma.sitePage.deleteMany();
  await prisma.cacheRefresh.deleteMany();
  await removePeople();
  server?.close();
  await prisma.$disconnect();
});

const open = async () => (await call('GET', '/site-pages/home/edit', { as: 'editor' })).body.data as { version: number; content: PageContent };
const section = (content: PageContent, type: string) => content.sections.find((item) => item.type === type)!;
const withHeading = (content: PageContent, heading: string) => {
  const copy = structuredClone(content);
  section(copy, 'hero').data.heading = heading;
  return copy;
};
const save = (version: number, content: PageContent, as: Person = 'editor') => call('PUT', '/site-pages/home/draft', { as, body: { version, content } });
const publish = (version: number, as: Person = 'publisher') => call('POST', '/site-pages/home/publish', { as, body: { version } });

describe('page content', () => {
  const home = PAGES.home!;

  it.each(Object.entries(PAGES))('starts with text that can be published: %s', (_key, page) => {
    // Except stock photos of vehicles that aren't the company's own.
    expect(findProblems(page, page.defaults).filter(({ message }) => !message.startsWith('This is a stock photo'))).toEqual([]);
    expect(normalise(page, page.defaults)).toEqual(page.defaults);
    expect(Object.keys(page.sections)).toEqual(page.defaults.sections.map(({ type }) => type));
  });

  it('lets every section move or hide on a page without a fixed last one', () => {
    const about = PAGES.about!;
    const [hero, ...rest] = about.defaults.sections;
    const moved = [...rest.reverse(), hero!].map((item) => ({ ...item, visible: false }));
    const result = normalise(about, { ...about.defaults, sections: moved });
    expect(result.sections.map(({ type, visible }) => [type, visible])).toEqual([['hero', true], ['moments', false], ['timeline', false], ['principles', false], ['story', false]]);
  });

  it('allows no logos at all, and needs a name, a picture and a safe link for each one', () => {
    const content = structuredClone(home.defaults);
    const { data } = section(content, 'associations');
    data.items = [];
    expect(findProblems(home, content)).toEqual([]);
    const logo = { name: 'KEEP', image: '/images/logos/nma.webp', link: '', footer: 'yes' };
    data.items = [logo, { ...logo, link: 'https://keep.org.np' }, { ...logo, name: '', image: '', link: 'javascript:alert(1)' }];
    expect(findProblems(home, content).map(({ field }) => field)).toEqual(['items.2.name', 'items.2.image', 'items.2.link']);
  });

  it('needs a year, a text and a photo for each milestone', () => {
    const content = structuredClone(PAGES.about!.defaults);
    section(content, 'timeline').data.items = [{ year: '1991', text: 'The first trek.', image: '/images/about/timeline-1.webp' }, { year: '', text: '', image: '' }];
    expect(findProblems(PAGES.about!, content).map(({ section: type, field }) => `${type}.${field}`)).toEqual(['timeline.items.1.year', 'timeline.items.1.text', 'timeline.items.1.image']);
  });

  it('adds new sections, drops old ones and keeps the fixed ones in place', () => {
    const faq = section(home.defaults, 'faq');
    const result = normalise(home, {
      seo: home.defaults.seo,
      sections: [
        { type: 'cta', visible: false, data: { heading: 'Mine', items: [] } },
        { type: 'gone', visible: true, data: {} },
        { ...faq, visible: false, data: { ...faq.data, heading: 'Mine', items: 'broken' } },
      ],
    });
    const types = result.sections.map(({ type }) => type);
    expect(types).toHaveLength(home.defaults.sections.length);
    expect([types[0], types[1], types.at(-1)]).toEqual(['hero', 'faq', 'cta']);
    expect(section(result, 'cta')).toMatchObject({ visible: true, data: { heading: 'Mine' } });
    expect(section(result, 'cta').data).not.toHaveProperty('items');
    expect(section(result, 'faq')).toMatchObject({ visible: false, data: { heading: 'Mine', items: faq.data.items } });
  });

  it.each(['javascript:alert(1)', '//evil.example', '/\\evil.example', 'http://plain.example', 'https://', 'packages'])('refuses the link %s', (link) => {
    const content = structuredClone(home.defaults);
    section(content, 'cta').data.buttonLink = link;
    expect(findProblems(home, content)).toMatchObject([{ section: 'cta', field: 'buttonLink' }]);
  });
});

describe('editing a page', () => {
  it('shows visitors nothing until it is published', async () => {
    const { version, content } = await open();
    const saved = await save(version, withHeading(content, 'New heading'));
    expect(saved.body.data).toMatchObject({ version: version + 1, hasUnpublishedChanges: true, updatedBy: 'Test editor', publishedAt: null });
    expect((await call('GET', '/site-pages/home')).status).toBe(404);

    const published = await publish(version + 1);
    expect(published.body.data).toMatchObject({ hasUnpublishedChanges: false, publishedBy: 'Test publisher' });
    const live = await call('GET', '/site-pages/home');
    expect(section(live.body.data, 'hero').data.heading).toBe('New heading');
  });

  it('never overwrites what someone else saved', async () => {
    const { version, content } = await open();
    const both = await Promise.all([save(version, withHeading(content, 'A')), save(version, withHeading(content, 'B'), 'publisher')]);
    expect(both.map(({ status }) => status).sort()).toEqual([200, 409]);
    expect((await publish(version)).status).toBe(409);
  });

  it('publishes only once when two people press the button', async () => {
    const { version } = await open();
    const both = await Promise.all([publish(version), publish(version)]);
    expect(both.map(({ status }) => status).sort()).toEqual([200, 409]);
    expect(await prisma.sitePageRevision.count({ where: { note: null } })).toBe(1);
  });

  it('keeps unfinished work but does not publish it', async () => {
    const { version, content } = await open();
    section(content, 'faq').data.items = [{ question: 'Is it cold?', answer: '<p> </p>' }];
    expect((await save(version, content)).status).toBe(200);
    const res = await publish(version + 1);
    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual([{ field: 'faq.items.0.answer', message: 'Please fill this in' }]);

    section(content, 'faq').visible = false;
    await save(version + 1, content);
    expect((await publish(version + 2)).status).toBe(200);
  });

  it('can go back to an earlier version, and to the original text', async () => {
    const { version, content } = await open();
    await save(version, withHeading(content, 'First'));
    await publish(version + 1);
    await save(version + 2, withHeading(content, 'Second'));
    await publish(version + 3);
    const history = (await call('GET', '/site-pages/home/history', { as: 'editor' })).body.data;
    expect(history.map(({ note, createdBy }: { note: string | null; createdBy: string | null }) => note ?? createdBy)).toEqual(['Test publisher', 'Test publisher', 'Original text']);

    const restore = (id: string, at: number) => call('POST', `/site-pages/home/history/${id}/restore`, { as: 'editor', body: { version: at } });
    const first = await restore(history[1].id, version + 4);
    expect(section(first.body.data.content, 'hero').data.heading).toBe('First');
    expect(section((await call('GET', '/site-pages/home')).body.data, 'hero').data.heading).toBe('Second');
    const original = await restore(history[2].id, version + 5);
    expect(original.body.data.content).toEqual(content);

    const discarded = await call('POST', '/site-pages/home/discard', { as: 'editor', body: { version: version + 6 } });
    expect(section(discarded.body.data.content, 'hero').data.heading).toBe('Second');
    expect(discarded.body.data.hasUnpublishedChanges).toBe(false);
  });

  it('checks who may do what', async () => {
    const { version, content } = await open();
    expect((await publish(version, 'editor')).status).toBe(403);
    expect((await call('GET', '/site-pages/home/edit', { as: 'outsider' })).status).toBe(403);
    expect((await save(version, content, 'outsider')).status).toBe(403);
    expect((await call('GET', '/site-pages/home/edit')).status).toBe(401);
    expect((await call('POST', '/cache-refresh', { as: 'editor' })).status).toBe(403);
    for (const key of ['nope', 'constructor', '__proto__']) expect((await call('GET', `/site-pages/${key}/edit`, { as: 'editor' })).status).toBe(404);
  });
});

describe('the other pages', () => {
  it('are saved, published and refreshed apart from the home page', async () => {
    const edit = async (key: string) => (await call('GET', `/site-pages/${key}/edit`, { as: 'editor' })).body.data;
    const home = await edit('home');
    const about = await edit('about');
    expect(about).toMatchObject({ title: 'About us', path: '/about', hasUnpublishedChanges: false });
    section(about.content, 'timeline').data.items = [{ year: '1991', text: 'The first trek.', image: '/images/about/timeline-1.webp' }];
    await call('PUT', '/site-pages/about/draft', { as: 'editor', body: { version: about.version, content: about.content } });
    expect((await call('POST', '/site-pages/about/publish', { as: 'publisher', body: { version: about.version + 1 } })).status).toBe(200);

    expect(section((await call('GET', '/site-pages/about')).body.data, 'timeline').data.items).toHaveLength(1);
    expect((await call('GET', '/site-pages/managing-director')).status).toBe(404);
    expect((await edit('home')).version).toBe(home.version);
  });

  it('wait for a check before they first go on the website', async () => {
    const edit = async (key: string) => (await call('GET', `/site-pages/${key}/edit`, { as: 'editor' })).body.data;
    const send = (key: string, version: number) => call('POST', `/site-pages/${key}/publish`, { as: 'publisher', body: { version } });
    expect((await edit('about')).checkFirst).toBeNull();
    const permits = await edit('permits-and-costs');
    expect(permits).toMatchObject({ hasUnpublishedChanges: true, checkFirst: expect.stringContaining('Check every one') });
    expect((await call('GET', '/site-pages/permits-and-costs')).status).toBe(404);
    // Correct as it is: it can be published without a change.
    expect((await send('permits-and-costs', permits.version)).body.data).toMatchObject({ hasUnpublishedChanges: false, checkFirst: null });

    const vehicles = await edit('exclusive-vehicles');
    const refused = await send('exclusive-vehicles', vehicles.version);
    expect(refused.status).toBe(422);
    expect(refused.body.errors).toHaveLength(16);
    expect(refused.body.errors[0]).toEqual({ field: 'fleet.items.0.image', message: expect.stringContaining('stock photo') });
    const fleet = section(vehicles.content, 'fleet');
    fleet.data.items = [{ ...(fleet.data.items as Record<string, string>[])[0]!, image: 'https://api.test/files/public/website/bus.jpg', image2: '', image3: '', image4: '' }];
    await call('PUT', '/site-pages/exclusive-vehicles/draft', { as: 'editor', body: { version: vehicles.version, content: vehicles.content } });
    expect((await send('exclusive-vehicles', vehicles.version + 1)).status).toBe(200);
  });

  it.each([
    ['parks', 'permits', 'TIMS Card NPR 2,000'],
    ['parks', 'permits', 'TIMS Card:'],
    ['parks', 'guide', 'maybe'],
    ['peaks', 'spring', '$350'],
    ['peaks', 'height', '6,584'],
  ])('refuse a mistake in the fees: %s.%s = %s', (type, field, value) => {
    const page = PAGES['permits-and-costs']!;
    const content = structuredClone(page.defaults);
    (section(content, type).data.items as Record<string, string>[])[0]![field] = value;
    expect(findProblems(page, content)).toMatchObject([{ section: type, field: `items.0.${field}` }]);
  });

  it('a preview pass opens its own page only', async () => {
    const { url } = (await call('POST', '/site-pages/about/preview', { as: 'editor' })).body.data;
    const token = new URL(url).searchParams.get('token')!;
    const read = (key: string) => call('GET', `/site-pages/${key}/preview`, { headers: { 'x-preview-token': token } });
    expect((await read('about')).status).toBe(200);
    expect((await read('home')).status).toBe(401);
  });
});

describe('private preview', () => {
  const read = (token?: string) => call('GET', '/site-pages/home/preview', { headers: token ? { 'x-preview-token': token } : {} });

  it('shows the draft to the holder of a pass, and the pass opens nothing else', async () => {
    const { version, content } = await open();
    await save(version, withHeading(content, 'Draft only'));
    const { url } = (await call('POST', '/site-pages/home/preview', { as: 'editor' })).body.data;
    const token = new URL(url).searchParams.get('token')!;
    expect(section((await read(token)).body.data, 'hero').data.heading).toBe('Draft only');

    expect((await call('GET', '/site-pages/home/edit', { headers: { Authorization: `Bearer ${token}` } })).status).toBe(401);
    expect((await read()).status).toBe(401);
    expect((await read(tokens.editor)).status).toBe(401);
    expect((await call('POST', '/site-pages/home/preview', { as: 'outsider' })).status).toBe(403);
  });
});

describe('page SEO', () => {
  it('is saved for one page at a time, and emptied texts are gone', async () => {
    await prisma.pageSeo.deleteMany();
    const save = (body: object, as: Person | undefined = 'publisher') => call('PUT', '/page-seo', { as, body });
    const team = { path: '/team', metaTitle: ' Our guides ', metaDescription: '' };
    expect((await call('PUT', '/page-seo', { body: team })).status).toBe(401);
    expect((await save(team, 'editor')).status).toBe(403);
    for (const path of ['team', '//evil.test', '/a b', '/team?x=1', '/Team', '/']) expect((await save({ ...team, path })).status, path).toBe(400);
    expect((await save({ ...team, metaTitle: 'a'.repeat(121) })).status).toBe(400);

    expect((await save(team)).status).toBe(200);
    await save({ path: '/destinations/nepal', metaTitle: null, metaDescription: 'Treks in Nepal' });
    expect((await call('GET', '/page-seo')).body.data).toEqual([
      { path: '/destinations/nepal', metaTitle: null, metaDescription: 'Treks in Nepal' },
      { path: '/team', metaTitle: 'Our guides', metaDescription: null },
    ]);
    await save({ path: '/team', metaTitle: '  ', metaDescription: null });
    await save({ path: '/destinations/nepal', metaTitle: null, metaDescription: null });
    expect((await call('GET', '/page-seo')).body.data).toEqual([]);
  });
});

describe('refreshing the website', () => {
  let website: Server;
  let answer = 200;
  let pageAnswer = 200;
  let visited: string[] = [];
  let received: { tags: string[]; paths: string[]; secret: unknown }[] = [];
  let service: CacheRefreshService;
  const repository = new CacheRefreshRepository(prisma);
  const makeDue = () => prisma.cacheRefresh.updateMany({ data: { nextAttemptAt: new Date(0) } });

  beforeAll(async () => {
    website = createServer((req, res) => {
      if (req.method === 'GET') {
        visited.push(req.url!);
        res.writeHead(pageAnswer).end();
        return;
      }
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        received.push({ ...JSON.parse(body), secret: req.headers['x-revalidate-secret'] });
        res.writeHead(answer).end('{}');
      });
    }).listen(0);
    await new Promise((resolve) => website.once('listening', resolve));
    service = new CacheRefreshService(repository, { url: `http://127.0.0.1:${(website.address() as AddressInfo).port}`, secret: 'shh' });
  });
  beforeEach(() => {
    answer = 200;
    pageAnswer = 200;
    received = [];
    visited = [];
  });
  afterAll(() => void website?.close());

  it('sends an edit at once', async () => {
    await service.request(['blogs'], ['/blog']);
    await service.run();
    expect(received).toEqual([{ tags: ['blogs'], paths: ['/blog'], secret: 'shh' }]);
    expect(await service.status()).toMatchObject({ state: 'live', pending: 0, lastError: null });
  });

  it('repeats each one once, in case a page was being loaded at that moment', async () => {
    await service.request(['blogs']);
    await service.run();
    expect(received).toHaveLength(1);
    const [stored] = await prisma.cacheRefresh.findMany();
    expect(stored!.status).toBe('CONFIRMING');
    expect(stored!.nextAttemptAt.getTime() - Date.now()).toBeGreaterThan(8_000);
    for (let i = 0; i < 2; i++) {
      await makeDue();
      await service.run();
    }
    expect(received).toHaveLength(2);
    expect(await prisma.cacheRefresh.findFirst()).toMatchObject({ status: 'DONE' });
  });

  it('starts with what was left, and wakes up by itself for a retry', async () => {
    answer = 503;
    await repository.create(['blogs'], []);
    const started = new CacheRefreshService(repository, { url: `http://127.0.0.1:${(website.address() as AddressInfo).port}`, secret: 'shh' });
    started.start();
    await expect.poll(() => received.length).toBe(1);
    answer = 200;
    await expect.poll(async () => (await started.status()).state, { timeout: 8_000 }).toBe('live');
    await started.stop();
  }, 12_000);

  it('keeps trying through an outage and a restart, then sends everything together', async () => {
    answer = 503;
    await service.request(['blogs']);
    await service.run();
    expect(await service.status()).toMatchObject({ state: 'delayed', pending: 1, lastError: 'The website answered with error 503' });
    const [waiting] = await prisma.cacheRefresh.findMany();
    expect(waiting!.nextAttemptAt.getTime()).toBeGreaterThan(Date.now());

    answer = 200;
    received = [];
    await repository.create(['blogs', 'packages'], ['/']);
    await makeDue();
    const restarted = new CacheRefreshService(repository, { url: `http://127.0.0.1:${(website.address() as AddressInfo).port}`, secret: 'shh' });
    await restarted.run();
    expect(received).toEqual([{ tags: ['blogs', 'packages'], paths: ['/'], secret: 'shh' }]);
    expect(await restarted.status()).toMatchObject({ state: 'live', pending: 0 });
  });

  it('has the cleared pages rebuilt before calling them live', async () => {
    pageAnswer = 500;
    await service.request(['blogs'], ['/blog', '*']);
    await service.run();
    expect(visited.sort()).toEqual(['/', '/blog']);
    expect((await service.status()).state).toBe('delayed');
    expect((await service.status()).lastError).toMatch(/^The website could not rebuild .* \(error 500\)$/);
    pageAnswer = 404;
    await makeDue();
    await service.run();
    expect((await service.status()).state).toBe('live');
  });

  it('says when the two secrets differ, and gives up after a day', async () => {
    answer = 401;
    await repository.create(['blogs'], []);
    await prisma.cacheRefresh.updateMany({ data: { createdAt: new Date(Date.now() - 25 * 60 * 60_000) } });
    await service.run();
    expect(await prisma.cacheRefresh.findFirst()).toMatchObject({ status: 'FAILED' });
    const status = await service.status();
    expect(status).toMatchObject({ state: 'delayed', pending: 0 });
    expect(status.lastError).toContain('REVALIDATION_SECRET');
  });

  it('stores nothing when the website is not connected', async () => {
    const off = new CacheRefreshService(repository, { url: 'http://127.0.0.1:1', secret: '' });
    await off.request(['blogs']);
    expect(await prisma.cacheRefresh.count()).toBe(0);
    expect((await off.status()).state).toBe('off');
  });

  it('publishing a page refreshes it', async () => {
    const pages = new SitePageService(new SitePageRepository(prisma), service);
    const { version } = await pages.findForEditing('home');
    await pages.publish('home', version, ids.publisher!);
    await service.run();
    expect(received.flatMap(({ tags, paths }) => [...tags, ...paths])).toEqual(['site-page:home', '/']);
  });
});
