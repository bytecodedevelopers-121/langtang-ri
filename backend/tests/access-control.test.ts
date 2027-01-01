import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { access, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcrypt';
import sharp from 'sharp';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Booking } from '@prisma/client';
import app from '../src/app';
import prisma from '../src/config/prisma';
import { bookingAlertEmail, bookingReceivedEmail } from '../src/modules/booking/booking.mail';
import { enquiryAdminAlertEmail } from '../src/modules/contact-message/contact-message.mail';
import { processImage } from '../src/lib/imageProcessor';
import { normalizeYoutubeUrl } from '../src/lib/youtube';

const PASSWORD = 'Correct-horse-1';
let server: Server;
let base: string;
let ip = 1;
const ids: Record<string, string> = {};
const tokens: Record<string, string> = {};

async function call(method: string, url: string, opts: { as?: string; body?: unknown; form?: FormData; ip?: string } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(opts.as ? { Authorization: `Bearer ${tokens[opts.as]}` } : {}),
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      'X-Forwarded-For': opts.ip ?? '10.0.0.1',
    },
    body: opts.form ?? (opts.body ? JSON.stringify(opts.body) : undefined),
  });
  return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
}

const login = (email: string, password = PASSWORD, from = `10.0.1.${ip++}`) =>
  call('POST', '/auth/login', { body: { email, password }, ip: from });

beforeAll(async () => {
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.blog.deleteMany();
  await prisma.blogAuthor.deleteMany();
  await prisma.category.deleteMany();
  await prisma.categoryType.deleteMany();
  await prisma.urlInfo.deleteMany({ where: { ownerType: 'blog' } });
  await prisma.contactMessage.deleteMany();
  await prisma.trekAlbum.deleteMany();
  await prisma.companyDocument.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.bookingOptions.deleteMany();
  await prisma.package.deleteMany();
  await prisma.redirectManager.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.destination.deleteMany();

  const names = ['create:user', 'read:user', 'update:user', 'delete:user', 'create:role', 'read:role', 'update:role', 'read:blog', 'delete:blog', 'create:document', 'read:document', 'update:document', 'delete:document', 'create:team', 'read:team', 'update:team', 'delete:team', 'create:testimonial', 'read:testimonial', 'update:testimonial', 'delete:testimonial', 'create:destination', 'read:destination', 'update:destination', 'delete:destination', 'create:activity', 'read:activity', 'update:activity', 'delete:activity', 'create:package', 'read:package', 'update:package', 'delete:package', 'read:booking', 'update:booking', 'delete:booking', 'create:payment', 'delete:payment', 'read:album', 'update:album', 'delete:album', 'read:booking-options', 'update:booking-options'];
  for (const name of names) {
    const [action, subject] = name.split(':');
    ids[name] = (await prisma.permission.create({ data: { name, action, subject } })).id;
  }
  const role = async (key: string, perms: string[], isSystem = false) => {
    ids[key] = (await prisma.role.create({
      data: { name: key, isSystem, permissions: { connect: perms.map((p) => ({ id: ids[p] })) } },
    })).id;
  };
  await role('superRole', names, true);
  await role('managerRole', names.filter((n) => n !== 'delete:blog'));
  await role('basicRole', []);

  const password = await bcrypt.hash(PASSWORD, 4);
  for (const [key, roleKey] of [['super', 'superRole'], ['manager', 'managerRole'], ['basic', 'basicRole']]) {
    const email = `${key}@example.com`;
    ids[key] = (await prisma.user.create({ data: { email, password, roleId: ids[roleKey], isSuperAdmin: key === 'super' } })).id;
  }

  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  for (const key of ['super', 'manager', 'basic']) tokens[key] = (await login(`${key}@example.com`)).body.data.accessToken;
});

afterAll(async () => {
  server?.close();
  await prisma.$disconnect();
});

describe('authentication', () => {
  it('has no public registration', async () => {
    const res = await call('POST', '/auth/register', {
      body: { email: 'evil@example.com', password: PASSWORD, firstName: 'a', lastName: 'b', roleId: ids.superRole, isSuperAdmin: true },
    });
    expect(res.status).toBe(404);
    expect(await prisma.user.count({ where: { email: 'evil@example.com' } })).toBe(0);
  });

  it('refreshes a session from the httpOnly cookie', async () => {
    const cookie = (await login('super@example.com')).headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    const res = await fetch(`${base}/auth/refresh`, { method: 'POST', headers: { Cookie: cookie.split(';')[0] } });
    expect(res.status).toBe(200);
  });

  it('blocks repeated failed logins', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) statuses.push((await login('super@example.com', 'wrong-password', '10.9.9.9')).status);
    expect(statuses.slice(0, 10).every((s) => s === 401)).toBe(true);
    expect(statuses[10]).toBe(429);
  });

  it('rejects a deleted user whose token has not expired', async () => {
    const user = await prisma.user.create({
      data: { email: 'gone@example.com', password: await bcrypt.hash(PASSWORD, 4), roleId: ids.basicRole },
    });
    tokens.gone = (await login('gone@example.com')).body.data.accessToken;
    expect((await call('GET', '/auth/me', { as: 'gone' })).status).toBe(200);
    await prisma.user.update({ where: { id: user.id }, data: { deletedAt: new Date() } });
    expect((await call('GET', '/auth/me', { as: 'gone' })).status).toBe(401);
  });
});

describe('users and roles', () => {
  const newUser = (email: string, roleId: string) => ({ email, password: PASSWORD, roleId });

  it('requires permission to list or create users', async () => {
    expect((await call('GET', '/users')).status).toBe(401);
    expect((await call('GET', '/users', { as: 'basic' })).status).toBe(403);
    expect((await call('POST', '/users', { as: 'basic', body: newUser('x@example.com', ids.basicRole) })).status).toBe(403);
    expect((await call('GET', '/users', { as: 'manager' })).status).toBe(200);
    expect((await call('POST', '/users', { as: 'manager', body: newUser('ok@example.com', ids.basicRole) })).status).toBe(201);
  });

  it('stops a manager granting access they do not have', async () => {
    expect((await call('POST', '/users', { as: 'manager', body: newUser('y@example.com', ids.superRole) })).status).toBe(403);
    expect((await call('PATCH', `/users/${ids.basic}`, { as: 'manager', body: { roleId: ids.superRole } })).status).toBe(403);
    expect((await call('PATCH', `/users/${ids.manager}`, { as: 'manager', body: { roleId: ids.superRole } })).status).toBe(403);
    expect((await call('POST', '/roles', { as: 'manager', body: { name: 'sneaky', permissionIds: [ids['delete:blog']] } })).status).toBe(403);
    expect((await call('PATCH', `/roles/${ids.managerRole}`, { as: 'manager', body: { permissionIds: [ids['delete:blog']] } })).status).toBe(403);
  });

  it('stops a manager taking over or removing a super admin', async () => {
    const body = { newPassword: 'Hijacked-pass-1' };
    expect((await call('PATCH', `/users/${ids.super}/reset-password`, { as: 'manager', body })).status).toBe(403);
    expect((await call('PATCH', `/users/${ids.super}/deactivate`, { as: 'manager' })).status).toBe(403);
    expect((await call('DELETE', `/users/${ids.super}`, { as: 'manager' })).status).toBe(403);
    expect((await call('PATCH', `/roles/${ids.superRole}`, { as: 'manager', body: { name: 'x' } })).status).toBe(403);
  });

  it('stops anyone locking themselves out', async () => {
    expect((await call('DELETE', `/users/${ids.super}`, { as: 'super' })).status).toBe(400);
  });

  it('lets role permissions work for people who are not super admins', async () => {
    expect((await call('GET', '/roles', { as: 'manager' })).status).toBe(200);
    expect((await call('GET', '/roles', { as: 'basic' })).status).toBe(403);
    const created = await call('POST', '/roles', { as: 'manager', body: { name: 'Editor', permissionIds: [ids['read:blog']] } });
    expect(created.status).toBe(201);
  });
});

describe('uploads', () => {
  const imageForm = async () => {
    const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: 'red' } }).png().toBuffer();
    const form = new FormData();
    form.append('storagePath', 'users/avatars/victim');
    form.append('file', new Blob([new Uint8Array(png)], { type: 'image/png' }), 'a.png');
    return form;
  };

  it('needs login, and the server chooses the path', async () => {
    expect((await call('POST', '/files/avatar', { form: await imageForm() })).status).toBe(401);
    const res = await call('POST', '/files/avatar', { as: 'basic', form: await imageForm() });
    expect(res.status).toBe(200);
    const saved: string = res.body.data.path;
    expect(saved).toMatch(new RegExp(`^users/avatars/${ids.basic}-[\\w-]+\\.jpg$`));
    const file = path.resolve('uploads/public', saved);
    expect((await readFile(file)).length).toBeGreaterThan(0);
    await rm(file);
  });

  it('keeps a see-through logo see-through, and saves photos as JPEG', async () => {
    const saved = async (alpha: number, preset: 'contentImage' | 'avatar' = 'contentImage') => {
      const png = await sharp({ create: { width: 8, height: 8, channels: 4, background: { r: 255, g: 0, b: 0, alpha } } }).png().toBuffer();
      const { buffer, extension } = await processImage(png, preset);
      const { data, info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
      return { extension, pixel: [...data.subarray(0, info.channels)] };
    };
    expect(await saved(0)).toMatchObject({ extension: 'webp', pixel: [expect.any(Number), expect.any(Number), expect.any(Number), 0] });
    expect((await saved(1)).extension).toBe('jpg');
    // White, not black, where the format can't be see-through.
    expect(await saved(0, 'avatar')).toEqual({ extension: 'jpg', pixel: [255, 255, 255] });
  });

  it('no longer exposes open upload, read or delete routes', async () => {
    expect((await call('POST', '/files/upload/public', { form: await imageForm() })).status).toBe(404);
    expect((await call('GET', '/files/private/x.jpg', { as: 'basic' })).status).toBe(404);
    expect((await call('DELETE', '/files/delete', { as: 'basic', body: { path: 'x.jpg' } })).status).toBe(404);
  });
});

describe('content', () => {
  it('filters blogs with isActive=false', async () => {
    for (const isActive of [true, false]) {
      await prisma.blog.create({ data: { title: `active ${isActive}`, content: 'x', blogDate: new Date(), isActive } });
    }
    const res = await call('GET', '/blogs/admin/all?isActive=false', { as: 'manager' });
    expect(res.body.data.items.map((b: { title: string }) => b.title)).toEqual(['active false']);
    const pub = await call('GET', '/blogs');
    expect(pub.body.data.items.map((b: { title: string }) => b.title)).toEqual(['active true']);
  });

  it('publishes a post without its author\'s email, and lists it without its text', async () => {
    const author = await prisma.blogAuthor.create({ data: { name: 'Pat Writer', email: 'private@example.com' } });
    const type = await prisma.categoryType.create({ data: { key: 'blog', name: 'Blog' } });
    const [shown, off] = await Promise.all([true, false].map((isActive) => prisma.category.create({ data: { title: isActive ? 'Guides' : 'Off', isActive, typeId: type.id } })));
    const post = {
      title: 'Packing for a trek', content: `<h2>Boots</h2><p>${'word '.repeat(401)}</p>`, blogDate: '2026-07-10',
      authorIds: [author.id], categoryIds: [shown.id, off.id], metaTitle: 'Packing list',
    };
    const { data: created } = (await call('POST', '/blogs', { as: 'super', body: post })).body;

    const list = await call('GET', '/blogs?search=Packing');
    expect(list.body.data.items).toMatchObject([
      { slug: 'packing-for-a-trek', readingMinutes: 3, imageUrl: null, authors: [{ name: 'Pat Writer' }], categories: [{ title: 'Guides' }] },
    ]);
    expect(list.body.data.items[0]).not.toHaveProperty('content');
    const open = await call('GET', '/blogs/packing-for-a-trek');
    expect(open.body.data).toMatchObject({ content: post.content, bannerUrl: null, meta: { metaTitle: 'Packing list' } });
    expect(JSON.stringify([list.body, open.body])).not.toContain('private@example.com');

    expect((await call('GET', '/blog-authors')).status).toBe(401);
    expect((await call('GET', '/blog-authors', { as: 'manager' })).body.data.items).toHaveLength(1);
    expect((await call('POST', '/blogs', { as: 'super', body: { ...post, title: '!!!!!!' } })).status).toBe(400);
    await prisma.blog.update({ where: { id: created.id }, data: { isActive: false } });
    expect((await call('GET', '/blogs/packing-for-a-trek')).status).toBe(404);
  });

  it('lets a page or category lose its parent, and its text', async () => {
    const make = async (url: string, body: object): Promise<string> => (await call('POST', url, { as: 'super', body })).body.data.id;
    const parent = await make('/pages', { title: 'Legal' });
    const page = await make('/pages', { title: 'Cookies', parentId: parent });
    expect((await call('PATCH', `/pages/${page}`, { as: 'super', body: { title: 'Cookie policy' } })).body.data.parentId).toBe(parent);
    expect((await call('PATCH', `/pages/${page}`, { as: 'super', body: { parentId: null } })).body.data.parentId).toBeNull();
    await prisma.page.deleteMany({ where: { id: { in: [page, parent] } } });

    const type = await prisma.categoryType.create({ data: { key: 'parents', name: 'Parents' } });
    const above = await make('/categories', { title: 'Above', typeId: type.id });
    const below = await make('/categories', { title: 'Below', typeId: type.id, parentId: above, description: '<p>Old</p>' });
    const cleared = await call('PATCH', `/categories/${below}`, { as: 'super', body: { parentId: null, description: '' } });
    expect(cleared.body.data).toMatchObject({ parentId: null, description: '' });
  });

  it('shows visitors only the documents that are switched on', async () => {
    const doc = (title: string, extra = {}) => ({ title, imageUrl: 'https://example.com/a.png', ...extra });
    expect((await call('POST', '/company-documents', { as: 'basic', body: doc('No') })).status).toBe(403);
    expect((await call('POST', '/company-documents', { as: 'manager', body: doc('Bad', { imageUrl: 'javascript:alert(1)' }) })).status).toBe(400);

    const created: Record<string, string> = {};
    for (const [title, extra] of [['Second', { sortOrder: 2 }], ['First', { sortOrder: 1 }], ['Hidden', { isActive: false }]] as const) {
      const res = await call('POST', '/company-documents', { as: 'manager', body: doc(title, extra) });
      expect(res.status).toBe(201);
      created[title] = res.body.data.id;
    }

    // `isActive=true/false` from a visitor must not reveal the hidden one.
    const pub = await call('GET', '/company-documents?isActive=false');
    expect(pub.body.data.items).toEqual([
      { id: created.First, title: 'First', imageUrl: 'https://example.com/a.png' },
      { id: created.Second, title: 'Second', imageUrl: 'https://example.com/a.png' },
    ]);

    const hidden = `/company-documents/admin/${created.Hidden}`;
    expect((await call('GET', hidden)).status).toBe(401);
    expect((await call('GET', hidden, { as: 'basic' })).status).toBe(403);
    expect((await call('GET', hidden, { as: 'manager' })).status).toBe(200);
    expect((await call('GET', '/company-documents/admin/all')).status).toBe(401);
    const off = await call('GET', '/company-documents/admin/all?isActive=false', { as: 'manager' });
    expect(off.body.data.items.map((d: { title: string }) => d.title)).toEqual(['Hidden']);

    expect((await call('DELETE', `/company-documents/${created.First}`, { as: 'manager' })).status).toBe(200);
    const after = await call('GET', '/company-documents');
    expect(after.body.data.items.map((d: { title: string }) => d.title)).toEqual(['Second']);
  });

  it('keeps awards and certificates on their own pages', async () => {
    const body = { title: 'Best Guide', type: 'AWARD', imageUrl: 'https://example.com/a.png' };
    expect((await call('POST', '/company-documents', { as: 'manager', body })).status).toBe(201);
    expect((await call('POST', '/company-documents', { as: 'manager', body: { ...body, type: 'OTHER' } })).status).toBe(400);
    const titles = async (query: string) =>
      (await call('GET', `/company-documents${query}`)).body.data.items.map((d: { title: string }) => d.title);
    expect(await titles('?type=AWARD')).toEqual(['Best Guide']);
    expect(await titles('')).not.toContain('Best Guide');
  });

  it('shows visitors only the team members that are switched on, in order', async () => {
    const add = (body: object, as = 'manager') => call('POST', '/team-members', { as, body: { position: 'Guide', ...body } });
    expect((await add({ name: 'No' }, 'basic')).status).toBe(403);
    expect((await add({ name: 'Bad', photoUrl: 'javascript:alert(1)' })).status).toBe(400);
    const second = (await add({ name: 'Second', sortOrder: 2, bio: 'Hello' })).body.data.id;
    const first = (await add({ name: 'First', sortOrder: 1 })).body.data.id;
    const hidden = (await add({ name: 'Hidden', isActive: false })).body.data.id;

    expect((await call('PATCH', `/team-members/${second}`, { as: 'manager', body: { bio: null } })).status).toBe(200);
    expect((await call('GET', '/team-members?isActive=false')).body.data.items).toEqual([
      { id: first, name: 'First', position: 'Guide', bio: null, photoUrl: null },
      { id: second, name: 'Second', position: 'Guide', bio: null, photoUrl: null },
    ]);
    expect((await call('GET', `/team-members/admin/${hidden}`)).status).toBe(401);
    expect((await call('GET', `/team-members/admin/${hidden}`, { as: 'basic' })).status).toBe(403);
    expect((await call('GET', '/team-members/admin/all?isActive=false', { as: 'manager' })).body.data.items).toHaveLength(1);
    expect((await call('DELETE', `/team-members/${first}`, { as: 'manager' })).status).toBe(200);
    expect((await call('GET', '/team-members')).body.data.items).toHaveLength(1);
  });

  it('publishes testimonials by kind, and always with a review or a video', async () => {
    const add = (body: object, as = 'manager') => call('POST', '/testimonials', { as, body });
    const names = async (query: string) =>
      (await call('GET', `/testimonials${query}`)).body.data.items.map((x: { name: string }) => x.name);

    expect((await add({ name: 'No', quote: 'x' }, 'basic')).status).toBe(403);
    expect((await add({ name: 'Empty' })).status).toBe(400);
    expect((await add({ name: 'Bad link', videoUrl: 'https://evil.example/watch?v=M7lc1UVf-VE' })).status).toBe(400);
    expect((await add({ name: 'Bad stars', quote: 'x', rating: 6 })).status).toBe(400);

    const written = (await add({ name: 'Written', quote: 'Great trek', rating: 5 })).body.data;
    expect(written.role).toBe('Traveller');
    const video = (await add({ name: 'Video', videoUrl: 'https://youtu.be/M7lc1UVf-VE?si=abc', sortOrder: 1 })).body.data;
    expect(video.videoUrl).toBe('https://www.youtube.com/watch?v=M7lc1UVf-VE');
    await add({ name: 'Hidden', quote: 'x', isActive: false });

    expect(await names('?kind=written')).toEqual(['Written']);
    expect(await names('?kind=video')).toEqual(['Video']);
    expect(await names('')).toEqual(['Written', 'Video']);

    // Removing the only content would leave an empty card.
    expect((await call('PATCH', `/testimonials/${written.id}`, { as: 'manager', body: { quote: null } })).status).toBe(400);
    expect((await call('PATCH', `/testimonials/${written.id}`, { as: 'manager', body: { rating: null } })).status).toBe(200);
    expect((await call('GET', `/testimonials/admin/${written.id}`)).status).toBe(401);
    expect((await call('DELETE', `/testimonials/${written.id}`, { as: 'manager' })).status).toBe(200);
    expect(await names('?kind=written')).toEqual([]);
  });

  it('gives each destination a lasting address and hides the inactive ones', async () => {
    const add = (body: object, as = 'manager') => call('POST', '/destinations', { as, body });
    expect((await add({ name: 'No' }, 'basic')).status).toBe(403);
    expect((await add({ name: '!!!' })).status).toBe(400);
    const nepal = (await add({ name: ' Nepal ', tagline: 'Treks', sortOrder: 1 })).body.data;
    expect(nepal.slug).toBe('nepal');
    expect((await add({ name: 'NEPAL' })).status).toBe(409);
    const hidden = (await add({ name: 'India', isActive: false })).body.data;

    expect((await call('PATCH', `/destinations/${nepal.id}`, { as: 'manager', body: { name: 'Nepal Himalaya', slug: 'x' } })).status).toBe(200);
    expect((await call('GET', '/destinations?isActive=false')).body.data.items).toEqual([
      { id: nepal.id, slug: 'nepal', name: 'Nepal Himalaya', tagline: 'Treks', imageUrl: null },
    ]);
    expect((await call('GET', `/destinations/admin/${hidden.id}`)).status).toBe(401);
    expect((await call('DELETE', `/destinations/${hidden.id}`, { as: 'manager' })).status).toBe(200);
    expect((await add({ name: 'India' })).status).toBe(201);
  });

  it('links a testimonial to the package it is about', async () => {
    const post = (path: string, body: object) => call('POST', path, { as: 'manager', body });
    const place = (await post('/destinations', { name: 'Review Land' })).body.data;
    const activity = (await post('/activities', { name: 'Reviewing' })).body.data;
    const trek = { price: 500, durationDays: 5, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] };
    const first = (await post('/packages', { ...trek, name: 'Reviewed Trek' })).body.data;
    const second = (await post('/packages', { ...trek, name: 'Quiet Trek' })).body.data;
    const about = async (slug: string) => (await call('GET', `/testimonials?package=${slug}`)).body.data.items.map((x: { name: string }) => x.name);

    expect((await post('/testimonials', { name: 'Lost', quote: 'x', packageId: 'nothing' })).status).toBe(400);
    const linked = (await post('/testimonials', { name: 'About the trek', quote: 'Great', packageId: first.id })).body.data;
    expect(linked.package).toEqual({ id: first.id, name: 'Reviewed Trek' });
    const general = (await post('/testimonials', { name: 'General', quote: 'Kind people' })).body.data;
    expect(await about('reviewed-trek')).toEqual(['About the trek']);
    expect(await about('quiet-trek')).toEqual([]);

    await call('PATCH', `/testimonials/${linked.id}`, { as: 'manager', body: { packageId: null } });
    expect(await about('reviewed-trek')).toEqual([]);
    await call('PATCH', `/testimonials/${linked.id}`, { as: 'manager', body: { packageId: first.id } });

    // The review outlives the package.
    expect((await call('DELETE', `/packages/${first.id}`, { as: 'manager' })).status).toBe(200);
    expect((await call('GET', `/testimonials/admin/${linked.id}`, { as: 'manager' })).body.data).toMatchObject({ name: 'About the trek', packageId: null, package: null });
    for (const { id } of [linked, general]) await call('DELETE', `/testimonials/${id}`, { as: 'manager' });
    for (const path of [`/packages/${second.id}`, `/destinations/${place.id}`, `/activities/${activity.id}`]) await call('DELETE', path, { as: 'manager' });
  });

  it('publishes a package only while it, its destination and its activity are all shown', async () => {
    const post = (path: string, body: object, as = 'manager') => call('POST', path, { as, body });
    const place = (await post('/destinations', { name: 'Mustang' })).body.data;
    const activity = (await post('/activities', { name: 'Trekking' })).body.data;
    const trek = {
      name: 'Upper Mustang Trek',
      price: 1850.5,
      durationDays: 14,
      destinationId: place.id,
      activityId: activity.id,
      seasons: ['JUN_AUG', 'APR_MAY', 'JUN_AUG'],
    };
    const publicList = async () => (await call('GET', '/packages')).body.data.items;

    expect((await post('/packages', trek, 'basic')).status).toBe(403);
    for (const bad of [{ price: 0 }, { price: 10.005 }, { price: '10' }, { durationDays: 0 }, { seasons: [] }, { seasons: ['MAY'] }, { activityId: 'nope' }]) {
      expect((await post('/packages', { ...trek, ...bad })).status, JSON.stringify(bad)).toBe(400);
    }
    const created = (await post('/packages', trek)).body.data;
    expect((await post('/packages', trek)).status).toBe(409);
    const described = (await post('/packages', { ...trek, name: 'Hidden Draft', overview: '<p>Quiet days.</p>', isActive: false })).body.data;
    expect((await call('GET', `/packages/admin/${described.id}`, { as: 'manager' })).body.data.details).toMatchObject({ overview: '<p>Quiet days.</p>', itinerary: [] });
    expect((await post('/packages', { ...trek, name: 'Too Long', overview: 'a'.repeat(5001) })).status).toBe(400);
    await call('DELETE', `/packages/${described.id}`, { as: 'manager' });
    expect(await publicList()).toEqual([
      {
        id: created.id,
        slug: 'upper-mustang-trek',
        name: 'Upper Mustang Trek',
        imageUrl: null,
        price: 1850.5,
        durationDays: 14,
        seasons: ['JUN_AUG', 'APR_MAY'],
        isFeatured: false,
        mapLocation: null,
        weather: null,
        metaTitle: null,
        metaDescription: null,
        imageAlt: null,
        destination: { slug: 'mustang', name: 'Mustang' },
        activity: { slug: 'trekking', name: 'Trekking' },
      },
    ]);
    expect((await call('GET', `/packages/admin/${created.id}`)).status).toBe(401);

    for (const path of [`/packages/${created.id}`, `/destinations/${place.id}`, `/activities/${activity.id}`]) {
      await call('PATCH', path, { as: 'manager', body: { isActive: false } });
      expect(await publicList(), path).toEqual([]);
      await call('PATCH', path, { as: 'manager', body: { isActive: true } });
      expect(await publicList(), path).toHaveLength(1);
    }

    // In use, so it can't be deleted from under the package.
    expect((await call('DELETE', `/destinations/${place.id}`, { as: 'manager' })).status).toBe(409);
    expect((await call('DELETE', `/activities/${activity.id}`, { as: 'manager' })).status).toBe(409);
    expect((await call('DELETE', `/packages/${created.id}`, { as: 'manager' })).status).toBe(200);
    expect((await call('DELETE', `/activities/${activity.id}`, { as: 'manager' })).status).toBe(200);
  });

  it('places a package on the map of Nepal, moves it and takes it off', async () => {
    const place = (await call('POST', '/destinations', { as: 'manager', body: { name: 'Pinned Place' } })).body.data;
    const activity = (await call('POST', '/activities', { as: 'manager', body: { name: 'Pinned Activity' } })).body.data;
    const mapLocation = { region: 'annapurna', latitude: 28.53, longitude: 83.878 };
    const trek = { name: 'Pinned Trek', price: 890, durationDays: 10, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] };

    for (const bad of [
      { region: 'annapurna' },
      { ...mapLocation, region: 'atlantis' },
      { ...mapLocation, latitude: 83.878, longitude: 28.53 },
      { ...mapLocation, latitude: '28.53' },
      { ...mapLocation, longitude: null },
    ]) {
      expect((await call('POST', '/packages', { as: 'manager', body: { ...trek, mapLocation: bad } })).status, JSON.stringify(bad)).toBe(400);
    }

    const created = (await call('POST', '/packages', { as: 'manager', body: { ...trek, mapLocation } })).body.data;
    expect(created.mapLocation).toEqual(mapLocation);
    expect(created).not.toHaveProperty('mapRegion');
    const shown = async () => (await call('GET', '/packages')).body.data.items.find(({ id }: { id: string }) => id === created.id);
    const change = (body: object) => call('PATCH', `/packages/${created.id}`, { as: 'manager', body });
    expect((await shown()).mapLocation).toEqual(mapLocation);

    await change({ price: 900 });
    expect(await shown()).toMatchObject({ price: 900, mapLocation });
    await change({ mapLocation: { ...mapLocation, region: 'mustang' } });
    expect((await shown()).mapLocation.region).toBe('mustang');
    await change({ mapLocation: null });
    expect((await shown()).mapLocation).toBeNull();

    // The database refuses half a position, whatever writes it.
    await expect(prisma.package.update({ where: { id: created.id }, data: { mapRegion: 'everest' } })).rejects.toThrow();

    for (const path of [`/packages/${created.id}`, `/destinations/${place.id}`, `/activities/${activity.id}`]) await call('DELETE', path, { as: 'manager' });
  });

  it('keeps the place whose weather a package shows', async () => {
    const make = async (path: string, body: object) => (await call('POST', path, { as: 'manager', body })).body.data;
    const place = await make('/destinations', { name: 'Windy' });
    const activity = await make('/activities', { name: 'Windy' });
    const { id } = await make('/packages', { name: 'Windy Trek', price: 690, durationDays: 7, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] });
    const change = (body: object) => call('PATCH', `/packages/${id}`, { as: 'manager', body });
    const shown = async () => (await call('GET', '/packages')).body.data.items.find((item: { id: string }) => item.id === id).weather;
    const weather = { place: 'Kyanjin Gompa', latitude: 28.2116, longitude: 85.5665, elevation: 3870, showOnHome: true };

    for (const bad of [{ ...weather, place: ' ' }, { ...weather, latitude: 85.5665, longitude: 28.2116 }, { ...weather, elevation: null }, { place: 'Kyanjin Gompa' }]) {
      expect((await change({ weather: bad })).status, JSON.stringify(bad)).toBe(400);
    }
    expect(await shown()).toBeNull();
    expect((await change({ weather })).body.data.weather).toEqual(weather);
    await change({ price: 700 });
    expect(await shown()).toEqual(weather);

    const copy = (await call('POST', `/packages/${id}/duplicate`, { as: 'manager', body: { name: 'Windy Copy' } })).body.data;
    expect(copy.weather).toEqual({ ...weather, showOnHome: false });
    await change({ weather: null });
    expect(await shown()).toBeNull();

    for (const path of [`/packages/${id}`, `/packages/${copy.id}`, `/destinations/${place.id}`, `/activities/${activity.id}`]) await call('DELETE', path, { as: 'manager' });
  });

  it('changes the address of a package, and leads old links to the new one', async () => {
    const make = async (path: string, body: object) => (await call('POST', path, { as: 'manager', body })).body.data;
    const place = await make('/destinations', { name: 'Moving' });
    const activity = await make('/activities', { name: 'Moving' });
    const trek = { price: 690, durationDays: 7, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] };
    const { id } = await make('/packages', { ...trek, name: 'First Address' });
    const other = await make('/packages', { ...trek, name: 'Other Trek' });
    const change = (body: object, as = 'manager') => call('PATCH', `/packages/${id}`, { as, body });
    const leadsTo = async (path: string) => (await call('GET', `/redirects/resolve?path=${path}`)).body.data?.destination ?? null;

    for (const slug of ['', 'Has Spaces', 'double--hyphen', '-start', '../up', 'a'.repeat(151)]) expect((await change({ slug })).status, slug).toBe(400);
    expect((await change({ metaTitle: 'a'.repeat(121) })).status).toBe(400);
    expect((await change({ slug: 'second' }, 'basic')).status).toBe(403);
    expect((await change({ slug: other.slug })).status).toBe(409);
    expect(await prisma.redirectManager.count()).toBe(0);

    // Search engine texts alone leave the address be, and emptied ones are gone.
    expect((await change({ slug: 'first-address', metaTitle: ' Best Trek ', metaDescription: 'Seven days.', imageAlt: 'A ridge' })).body.data).toMatchObject({ metaTitle: 'Best Trek', imageAlt: 'A ridge' });
    expect(await prisma.redirectManager.count()).toBe(0);
    await change({ metaDescription: '  ' });
    expect((await call('GET', '/packages/slug/first-address')).body.data).toMatchObject({ metaTitle: 'Best Trek', metaDescription: null, imageAlt: 'A ridge' });
    const copy = (await call('POST', `/packages/${id}/duplicate`, { as: 'manager', body: { name: 'Copied Trek' } })).body.data;
    expect(copy).toMatchObject({ metaTitle: null, imageAlt: 'A ridge' });

    await call('POST', '/redirects', { as: 'super', body: { source: '/old-site/trek.html', destination: '/packages/first-address' } });
    expect((await change({ slug: 'second' })).status).toBe(200);
    expect((await call('GET', '/packages/slug/first-address')).status).toBe(404);
    expect(await leadsTo('/packages/first-address')).toBe('/packages/second');
    expect((await change({ slug: 'third' })).status).toBe(200);
    // Straight to the newest, never by way of the one between.
    for (const path of ['/packages/first-address', '/packages/second', '/old-site/trek.html']) expect(await leadsTo(path), path).toBe('/packages/third');
    // Back to the first: nothing leads away from it any more.
    expect((await change({ slug: 'first-address' })).status).toBe(200);
    expect(await leadsTo('/packages/first-address')).toBeNull();
    for (const path of ['/packages/second', '/packages/third']) expect(await leadsTo(path), path).toBe('/packages/first-address');

    for (const path of [`/packages/${id}`, `/packages/${other.id}`, `/packages/${copy.id}`, `/destinations/${place.id}`, `/activities/${activity.id}`]) await call('DELETE', path, { as: 'manager' });
  });

  it('leads old links to a blog post that moved', async () => {
    const blog = (await call('POST', '/blogs', { as: 'super', body: { title: 'When to go', content: '<p>Spring.</p>', blogDate: '2027-01-01', authorIds: [], categoryIds: [] } })).body.data;
    expect((await call('PATCH', `/blogs/${blog.id}`, { as: 'super', body: { slug: 'best-season' } })).status).toBe(200);
    expect((await call('GET', '/redirects/resolve?path=/blog/when-to-go')).body.data).toEqual({ destination: '/blog/best-season', isPermanent: true });
    await call('DELETE', `/blogs/${blog.id}`, { as: 'super' });
  });

  it('gives a package its own details, route and upcoming departures', async () => {
    const make = async (path: string, body: object) => (await call('POST', path, { as: 'manager', body })).body.data;
    const place = await make('/destinations', { name: 'Langtang' });
    const activity = await make('/activities', { name: 'Walking' });
    const { id, slug } = await make('/packages', { name: 'Langtang Loop', price: 690, durationDays: 7, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] });
    const put = (part: string, body: unknown, as = 'manager') => call('PUT', `/packages/${id}/${part}`, { as, body });
    const patchDetails = (body: unknown, as = 'manager') => call('PATCH', `/packages/${id}/details`, { as, body });
    const open = async () => (await call('GET', `/packages/slug/${slug}`)).body.data;

    expect(await open()).toMatchObject({ slug, price: 690, details: null, route: null, departures: [] });

    const details = {
      headline: 'Close to Kathmandu', overview: '', highlights: ['Kyanjin Gompa'], maxAltitude: 4984, grade: 'Moderate', startsAndEnds: '', groupSize: '',
      itineraryIntro: '', itinerary: [
        { title: 'Drive', description: '', accommodation: 'Tea house', meals: '', maxAltitude: null },
        { title: 'Trek', description: '', accommodation: '', meals: '', maxAltitude: 4984, route: 'Syabrubesi to Kyanjin', distance: '9 km', duration: '6 hrs', sleepAltitude: 3870 },
      ],
      facts: { accommodation: 'Tea houses', meals: '', transport: 'Jeep', guide: '', permits: '', language: 'English' },
      moreFacts: [{ label: 'Wi-Fi', value: 'In most lodges' }],
      addOns: { intro: '', packageIds: ['another'], descriptions: { another: 'Two days by the river' } },
      included: [], excluded: [], departuresIntro: '', information: [],
      knowBefore: [{ title: 'Best Time', text: '<h3>Spring</h3><table><tbody><tr><td><p>Day</p></td></tr></tbody></table>' }],
      packing: { intro: '<p>Pack light.</p>', categories: [{ title: 'Footwear', items: ['Boots', '<strong>Sandals</strong>'] }] },
      faqs: [{ title: 'Booking', items: [{ question: 'When should I book?', answer: '<p>Two months ahead.</p>' }] }],
    };
    const stay = { name: '', walk: '', description: '', amenities: [], highlights: [], photos: [] };
    const route = { returnsToStart: true, stops: [{ name: 'Syabrubesi', altitude: 1503, day: 1, x: 10.5, y: 50, label: 'above', stay }] };
    expect((await patchDetails(details, 'basic')).status).toBe(403);
    expect((await patchDetails({ ...details, maxAltitude: 9001 })).status).toBe(400);
    expect((await patchDetails({ moreFacts: [{ label: '', value: 'x' }] })).status).toBe(400);
    const map = { title: 'Langtang Loop map', imageUrl: 'https://example.com/map.jpg', description: 'From Syabrubesi' };
    expect((await put('trip-maps', { tripMaps: [map] }, 'basic')).status).toBe(403);
    expect((await put('trip-maps', { tripMaps: [{ ...map, imageUrl: 'javascript:alert(1)' }] })).status).toBe(400);
    expect((await put('trip-maps', { tripMaps: [map] })).status).toBe(200);
    const row = (minPeople: number, maxPeople: number, price: number, offerPrice: number | null = null) => ({ minPeople, maxPeople, price, offerPrice });
    const groupPrices = [row(1, 1, 690), row(2, 5, 600, 580)];
    expect((await put('group-prices', { groupPrices }, 'basic')).status).toBe(403);
    // Overlapping, a gap, upside down, and an offer that isn't one.
    for (const bad of [[row(1, 3, 690), row(3, 5, 600)], [row(1, 1, 690), row(3, 5, 600)], [row(4, 2, 690)], [row(1, 1, 690, 690)]]) {
      expect((await put('group-prices', { groupPrices: bad })).status, JSON.stringify(bad)).toBe(400);
    }
    expect((await put('group-prices', { groupPrices })).status).toBe(200);
    expect(await open()).toMatchObject({ groupPrices, tripMaps: [map] });
    expect((await put('route', { ...route, stops: [{ ...route.stops[0], x: 101 }] })).status).toBe(400);
    expect((await patchDetails(details)).status).toBe(200);
    // Two tabs saved at the same moment are both kept, and so is everything they didn't send.
    const included = ['<strong>All</strong> permits', 'Food & lodging'];
    const both = await Promise.all([patchDetails({ included }), patchDetails({ grade: 'Hard' }), patchDetails({ headline: 'Quiet valley' })]);
    expect(both.map(({ status }) => status)).toEqual([200, 200, 200]);
    expect((await open()).details).toEqual({ ...details, included, grade: 'Hard', headline: 'Quiet valley' });
    expect((await patchDetails({ included: ['<strong> </strong>'] })).status).toBe(400);
    expect((await patchDetails({ included: ['a'.repeat(301)] })).status).toBe(400);
    expect((await patchDetails({ addOns: { intro: '', packageIds: Array.from({ length: 7 }, (_, index) => `p${index}`) } })).status).toBe(400);
    expect((await patchDetails({ addOns: { ...details.addOns, descriptions: { another: 'a'.repeat(201) } } })).status).toBe(400);
    // Descriptions that are empty, or of trips no longer chosen, aren't kept.
    expect((await patchDetails({ addOns: { ...details.addOns, descriptions: { another: ' ', removed: 'Old' } } })).status).toBe(200);
    expect((await open()).details.addOns).toEqual({ intro: '', packageIds: ['another'], descriptions: {} });
    for (const bad of [{ title: ' ', text: 'Spring' }, { title: 'Best Time', text: '<p></p>' }]) {
      expect((await patchDetails({ knowBefore: [bad] })).status, JSON.stringify(bad)).toBe(400);
    }
    // A category needs a name and something in it.
    for (const bad of [{ title: '', items: ['Boots'] }, { title: 'Footwear', items: [] }, { title: 'Footwear', items: ['<strong> </strong>'] }]) {
      expect((await patchDetails({ packing: { intro: '', categories: [bad] } })).status, JSON.stringify(bad)).toBe(400);
    }
    // A group needs a name and a question, and a question an answer.
    const [group] = details.faqs;
    for (const bad of [{ ...group, title: ' ' }, { ...group, items: [] }, { ...group, items: [{ question: '', answer: 'Yes' }] }, { ...group, items: [{ question: 'Why?', answer: '<p></p>' }] }]) {
      expect((await patchDetails({ faqs: [bad] })).status, JSON.stringify(bad)).toBe(400);
    }
    expect((await call('PATCH', '/packages/nope/details', { as: 'manager', body: { grade: '' } })).status).toBe(404);
    await patchDetails(details);
    expect((await put('route', route)).status).toBe(200);
    expect(await open()).toMatchObject({ details, route });
    // The lists stay light.
    expect((await call('GET', '/packages/admin/all?search=Loop', { as: 'manager' })).body.data.items[0]).not.toHaveProperty('details');

    const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
    const past = { startDate: day(-3), price: null, spotsLeft: 4 };
    const soon = { startDate: day(5), price: null, spotsLeft: 0 };
    const later = { startDate: day(9), price: 650.5, spotsLeft: 8 };
    expect((await put('departures', { departures: [soon, soon] })).status).toBe(400);
    expect((await put('departures', { departures: [{ ...soon, startDate: '2027-02-30' }] })).status).toBe(400);
    const saved = (await put('departures', { departures: [later, soon, past] })).body.data.departures;
    expect(saved).toMatchObject([past, soon, later]);
    expect((await open()).departures).toMatchObject([{ ...soon, price: 690, hasOwnPrice: false }, { ...later, hasOwnPrice: true }]);
    expect((await call('GET', '/packages/departures')).body.data).toMatchObject([
      { ...soon, price: 690, package: { slug, name: 'Langtang Loop', durationDays: 7 } },
      { ...later, package: { slug } },
    ]);

    // A copy has everything but the dates, and starts hidden.
    await call('PATCH', `/packages/${id}`, { as: 'manager', body: { isFeatured: true, mapLocation: { region: 'langtang', latitude: 28.2, longitude: 85.5 } } });
    const duplicate = (name: string, as = 'manager', from = id) => call('POST', `/packages/${from}/duplicate`, { as, body: { name } });
    expect((await duplicate('Second Loop', 'basic')).status).toBe(403);
    expect((await duplicate('Langtang  loop')).status).toBe(409);
    expect((await duplicate(' ')).status).toBe(400);
    expect((await duplicate('Second Loop', 'manager', 'nope')).status).toBe(404);
    const copy = await duplicate('Second Loop');
    expect(copy.status).toBe(201);
    expect((await call('GET', `/packages/admin/${copy.body.data.id}`, { as: 'manager' })).body.data).toMatchObject({
      name: 'Second Loop', slug: 'second-loop', price: 690, durationDays: 7, seasons: ['APR_MAY'], destinationId: place.id, activityId: activity.id,
      mapLocation: { region: 'langtang', latitude: 28.2, longitude: 85.5 }, details, route, groupPrices, tripMaps: [map], departures: [], isActive: false, isFeatured: false,
    });
    expect((await call('GET', '/packages/slug/second-loop')).status).toBe(404);
    // Editing the copy leaves the first one alone.
    await call('PATCH', `/packages/${copy.body.data.id}/details`, { as: 'manager', body: { headline: 'Changed' } });
    expect((await open()).details.headline).toBe(details.headline);
    expect((await call('DELETE', `/packages/${copy.body.data.id}`, { as: 'manager' })).status).toBe(200);

    // A departure that stays in the list keeps its id; one left out is removed.
    const kept = (await put('departures', { departures: [{ ...soon, spotsLeft: 2 }] })).body.data.departures;
    expect(kept).toEqual([{ ...soon, spotsLeft: 2, id: saved[1].id, booked: 0, waiting: 0 }]);
    await put('departures', { departures: [{ ...soon, spotsLeft: 2 }], departuresIntro: '<p>Small groups</p>' });
    expect((await open()).details).toEqual({ ...details, departuresIntro: '<p>Small groups</p>' });

    await call('PATCH', `/packages/${id}`, { as: 'manager', body: { isActive: false } });
    expect((await call('GET', `/packages/slug/${slug}`)).status).toBe(404);
    expect((await call('GET', '/packages/departures')).body.data).toEqual([]);
    expect((await call('PUT', '/packages/nope/route', { as: 'manager', body: route })).status).toBe(404);
    expect((await call('DELETE', `/packages/${id}`, { as: 'manager' })).status).toBe(200);
  });
});

describe('bookings', () => {
  it('saves a booking at the real price, and refuses a wrong price, a full departure or missing details', async () => {
    const make = async (path: string, body: object) => (await call('POST', path, { as: 'manager', body })).body.data;
    const place = await make('/destinations', { name: 'Everest' });
    const activity = await make('/activities', { name: 'Climbing' });
    const { id, slug } = await make('/packages', { name: 'Everest View', price: 1225, durationDays: 11, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] });
    const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
    const departures = [{ startDate: day(10), price: 1000, spotsLeft: 3 }, { startDate: day(20), price: null, spotsLeft: 0 }];
    await call('PUT', `/packages/${id}/departures`, { as: 'manager', body: { departures } });
    const extra = { description: 'Ask us', chargeBy: 'FLAT', peoplePerRoom: 2, maxQuantity: null };
    const porter = { ...extra, id: 'porter', name: 'Porter', price: 180 };
    const extras = [porter, { ...extra, id: 'helicopter', name: 'Helicopter', price: 350, chargeBy: 'PERSON' }, { ...extra, id: 'night', name: 'Extra night', price: 60.5, chargeBy: 'ROOM' }, { ...extra, id: 'jeep', name: 'Jeep', price: 40, chargeBy: 'PERSON', maxQuantity: 2 }];
    const setExtras = (list: object[], as = 'manager') => call('PUT', `/packages/${id}/extras`, { as, body: { extras: list } });
    expect((await setExtras(extras, 'basic')).status).toBe(403);
    for (const [list, field] of [
      [[porter, { ...porter, id: 'other', name: 'PORTER' }], 'extras.1.name'], [[porter, { ...porter, name: 'Other' }], 'extras.1.id'], [[{ ...porter, price: 0 }], 'extras.0.price'],
      [[{ ...porter, chargeBy: 'DAY' }], 'extras.0.chargeBy'], [[{ ...porter, peoplePerRoom: 0 }], 'extras.0.peoplePerRoom'], [[{ ...porter, maxQuantity: 0 }], 'extras.0.maxQuantity'],
    ] as [object[], string][]) {
      const refused = await setExtras(list);
      expect([refused.status, refused.body.errors?.[0]?.field], field).toEqual([400, field]);
    }
    expect((await setExtras(extras)).body.data.extras).toEqual(extras);
    expect((await call('GET', `/packages/slug/${slug}`)).body.data.extras).toEqual(extras);
    // Another package doesn't have them.
    const other = await make('/packages', { name: 'Everest Flight', price: 500, durationDays: 1, destinationId: place.id, activityId: activity.id, seasons: ['APR_MAY'] });
    expect((await call('GET', `/packages/slug/${other.slug}`)).body.data.extras).toEqual([]);

    const booking = {
      packageSlug: slug, isGroupDate: false, startDate: day(30), travelers: 2, addOnIds: ['porter', 'helicopter'], promoCode: 'langtang5', depositPercent: 20, total: 3163.5,
      fullName: ' Test Person ', email: 'traveller@example.com', country: 'NP', phone: '+977 555 234 5678', whatsapp: '', notes: 'Vegetarian', acceptsTerms: true,
    };
    const book = (changes: object = {}, from?: string) => call('POST', '/bookings', { body: { ...booking, ...changes }, ip: from });
    const plain = { addOnIds: [], promoCode: null };

    // Closed until staff open it.
    expect((await book()).status).toBe(409);
    const { version, updatedAt, updatedBy, ...options } = (await call('GET', '/booking-options/edit', { as: 'manager' })).body.data;
    expect([version, updatedAt, updatedBy, options.isOpen]).toEqual([0, null, null, false]);
    expect((await call('PUT', '/booking-options', { as: 'manager', body: { ...options, version, isOpen: true } })).status).toBe(200);

    await prisma.coupon.create({ data: { code: 'LANGTANG5', name: 'Website', type: 'PERCENT', value: 5 } });
    const res = await book();
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ reference: expect.stringMatching(/^LR-[2-9A-Z]{8}$/) });
    const saved = await prisma.booking.findUniqueOrThrow({ where: { reference: res.body.data.reference } });
    expect({ ...saved, rate: Number(saved.rate), total: Number(saved.total), payNow: Number(saved.payNow), cardFee: Number(saved.cardFee) }).toMatchObject({
      packageId: id, packageName: 'Everest View', durationDays: 11, startDate: new Date(day(30)), travelers: 2, promoCode: 'LANGTANG5',
      rate: 1225, total: 3163.5, paymentChoice: 'DEPOSIT', depositPercent: 20, payNow: 633, cardFee: 25, fullName: 'Test Person', whatsapp: null, notes: 'Vegetarian',
    });
    expect(saved.addOns).toEqual([{ id: 'porter', name: 'Porter', price: 180, chargeBy: 'FLAT', quantity: 1 }, { id: 'helicopter', name: 'Helicopter', price: 350, chargeBy: 'PERSON', quantity: 2 }]);

    // Three people share two rooms, and the limit of two holds. The invoice lists the same.
    const shared = await book({ addOnIds: ['night', 'jeep'], promoCode: null, travelers: 3, total: 3876 }, '10.0.3.9');
    expect(shared.status).toBe(201);
    const { id: sharedId } = await prisma.booking.findUniqueOrThrow({ where: { reference: shared.body.data.reference } });
    const charges = async () => (await call('GET', `/bookings/${sharedId}`, { as: 'manager' })).body.data.charges;
    expect(await charges()).toEqual([{ label: 'Everest View (3 travellers)', amount: 3675 }, { label: 'Extra night (2 rooms)', amount: 121 }, { label: 'Jeep (2 travellers)', amount: 80 }]);
    // One made before packages had their own add-ons.
    await prisma.booking.update({ where: { id: sharedId }, data: { total: 3915, addOns: [{ id: 'x', name: 'Permit', price: 20, perPerson: true }, { id: 'y', name: 'Porter', price: 180, perPerson: false }] } });
    expect((await charges()).slice(1)).toEqual([{ label: 'Permit (3 travellers)', amount: 60 }, { label: 'Porter', amount: 180 }]);
    await prisma.booking.delete({ where: { id: sharedId } });
    expect((await book({ packageSlug: other.slug, addOnIds: ['porter'], promoCode: null, total: 1180 }, '10.0.3.9')).status).toBe(409);

    // A departure's own price, and paying in full. Without group prices, a bigger group pays the same each.
    const joinGroup = { ...plain, isGroupDate: true, startDate: day(10) };
    expect((await book({ ...joinGroup, depositPercent: 10, total: 2000 })).status).toBe(201);
    // Its seats are taken straight away, so another two don't fit in the one that is left.
    const placesLeft = async () => (await prisma.packageDeparture.findFirstOrThrow({ where: { packageId: id, startDate: new Date(day(10)) } })).spotsLeft;
    expect(await placesLeft()).toBe(1);
    const tooMany = await book({ ...joinGroup, total: 2000 });
    expect([tooMany.status, tooMany.body.message]).toEqual([409, 'This departure has only 1 seat left.']);
    expect((await book({ ...plain, travelers: 4, depositPercent: null, total: 4900 })).status).toBe(201);

    for (const refused of [
      { total: 1 }, { addOnIds: ['nope'] }, { startDate: day(0) }, { ...joinGroup, startDate: day(20), total: 2450 }, { ...joinGroup, startDate: day(30), total: 2450 },
      { depositPercent: 15 }, { travelers: 11 },
    ]) expect((await book(refused)).status, JSON.stringify(refused)).toBe(409);
    for (const bad of [{ travelers: 0 }, { travelers: 51 }, { depositPercent: 'x' }, { email: 'x' }, { phone: 'call me' }, { phone: '+977 -----' }, { phone: '984 1234567' }, { whatsapp: 'ask me' }, { fullName: ' ' }, { startDate: '2027-02-30' }, { acceptsTerms: false }, { isGroupDate: undefined }]) {
      expect((await book(bad, '10.0.3.4')).status, JSON.stringify(bad)).toBe(400);
    }
    expect((await book({ packageSlug: 'nope' }, '10.0.3.4')).status).toBe(404);
    expect(await prisma.booking.count()).toBe(3);

    // The package's own group prices replace its price, but not a departure's own price.
    const setGroupPrices = (groupPrices: object[]) => call('PUT', `/packages/${id}/group-prices`, { as: 'manager', body: { groupPrices } });
    await setGroupPrices([{ minPeople: 2, maxPeople: 3, price: 1200, offerPrice: 1100 }, { minPeople: 4, maxPeople: 6, price: 1000, offerPrice: null }]);
    // Another address, because of the limit on bookings.
    expect((await book({ ...plain, total: 2450 }, '10.0.3.1')).status).toBe(409);
    for (const [changes, rate] of [
      [{ travelers: 1, total: 1225 }, 1225], [{ travelers: 2, total: 2200 }, 1100], [{ travelers: 4, total: 4000 }, 1000], [{ travelers: 8, total: 8000 }, 1000], [{ startDate: day(10), total: 2200 }, 1100], [{ ...joinGroup, travelers: 1, total: 1000 }, 1000],
    ] as const) {
      const made = await book({ ...plain, ...changes }, '10.0.3.1');
      expect(made.status, JSON.stringify(changes)).toBe(201);
      const removed = await prisma.booking.delete({ where: { reference: made.body.data.reference } });
      // A private trip takes no seats, even when a group leaves on the same day.
      expect(removed.placesHeld).toBe('isGroupDate' in changes ? 1 : 0);
      expect(Number(removed.rate)).toBe(rate);
    }
    await setGroupPrices([]);
    expect(await placesLeft()).toBe(0);
    await prisma.packageDeparture.updateMany({ where: { packageId: id, startDate: new Date(day(10)) }, data: { spotsLeft: 1 } });

    // The answer got lost, so the same booking comes again: it is still one booking, even when it took the last seat, or both arrive at once.
    const count = await prisma.booking.count();
    const again = { ...joinGroup, travelers: 1, total: 1000, submissionId: 'a'.repeat(32) };
    const repeats = [...(await Promise.all([book(again, '10.0.3.5'), book(again, '10.0.3.5')])), await book(again, '10.0.3.5')];
    expect(repeats.map(({ status }) => status)).toEqual([201, 201, 201]);
    expect(new Set(repeats.map(({ body }) => body.data.reference)).size).toBe(1);
    expect(await prisma.booking.count()).toBe(count + 1);
    expect(await placesLeft()).toBe(0);
    expect((await book({ submissionId: 'x' }, '10.0.3.5')).status).toBe(400);
    await prisma.booking.delete({ where: { submissionId: again.submissionId } });
    await prisma.packageDeparture.updateMany({ where: { packageId: id, startDate: new Date(day(10)) }, data: { spotsLeft: 1 } });

    // Staff see them, newest first.
    expect((await call('GET', '/bookings', { as: 'basic' })).status).toBe(403);
    const list = async (query = '') => (await call('GET', `/bookings?${query}`, { as: 'manager' })).body.data.items;
    expect(await list()).toHaveLength(3);
    expect((await list('date=group')).map((item: { travelers: number }) => item.travelers)).toEqual([2]);
    expect((await list('search=lr-'))).toHaveLength(3);
    expect((await list('search=nobody'))).toHaveLength(0);
    expect((await call('GET', '/bookings?status=nope', { as: 'manager' })).status).toBe(400);
    const [group] = await list('date=group');
    expect(group).toMatchObject({ status: 'NEW', startDate: day(10), total: 2000, amountPaid: 0, balance: 2000, paymentState: 'unpaid' });

    // The places stay taken until it is cancelled, and are never counted twice.
    const departureNow = async () => (await call('GET', `/packages/admin/${id}`, { as: 'manager' })).body.data.departures[0];
    const change = (bookingId: string, body: object) => call('PATCH', `/bookings/${bookingId}`, { as: 'manager', body });
    expect(await departureNow()).toMatchObject({ spotsLeft: 1, booked: 2, waiting: 2 });
    expect((await change(group.id, { status: 'CONFIRMED', staffNotes: ' Call first ' })).body.data).toMatchObject({ status: 'CONFIRMED', staffNotes: 'Call first' });
    expect(await placesLeft()).toBe(1);
    // The package screen shows them next to the places left, but the website doesn't.
    expect(await departureNow()).toMatchObject({ startDate: day(10), spotsLeft: 1, booked: 2, waiting: 0 });
    expect((await call('GET', `/packages/slug/${slug}`)).body.data.departures[0]).not.toHaveProperty('booked');
    await change(group.id, { status: 'COMPLETED' });
    expect(await placesLeft()).toBe(1);
    await change(group.id, { status: 'CANCELLED' });
    expect(await placesLeft()).toBe(3);
    expect(await departureNow()).toMatchObject({ spotsLeft: 3, booked: 0, waiting: 0 });
    const both = await Promise.all([change(group.id, { status: 'CONFIRMED' }), change(group.id, { status: 'CONFIRMED' })]);
    expect(both.some(({ status }) => status === 200)).toBe(true);
    expect(await placesLeft()).toBe(1);
    // Not enough places for another two.
    const late = await prisma.booking.create({ data: { ...saved, id: undefined, addOns: [], reference: 'LR-LATE2345', startDate: new Date(day(10)), isGroupDate: true, status: 'CANCELLED' } });
    const refusedLate = await change(late.id, { status: 'NEW' });
    expect(refusedLate.status).toBe(409);
    expect(refusedLate.body.message).toContain('1 place left');
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: late.id } })).status).toBe('CANCELLED');
    // Staff who raise the places from an old screen keep the seats that were booked meanwhile, and can't take away booked ones.
    const saveDeparture = (spotsLeft: number, savedSpotsLeft?: number) =>
      call('PUT', `/packages/${id}/departures`, { as: 'manager', body: { departures: [{ ...departures[0], spotsLeft, savedSpotsLeft }, departures[1]] } });
    expect((await saveDeparture(5, 3)).status).toBe(200);
    expect(await placesLeft()).toBe(3);
    expect((await saveDeparture(1, 5)).status).toBe(409);
    expect((await saveDeparture(1, 3)).status).toBe(200);
    expect(await placesLeft()).toBe(1);
    // Two people after the last seat: only one gets it.
    const last = await Promise.all(['10.0.3.2', '10.0.3.3'].map((from) => book({ ...joinGroup, travelers: 1, total: 1000 }, from)));
    expect(last.map(({ status }) => status).sort()).toEqual([201, 409]);
    expect(await placesLeft()).toBe(0);
    const winner = await prisma.booking.findUniqueOrThrow({ where: { reference: last.find(({ status }) => status === 201)!.body.data.reference } });
    expect((await call('DELETE', `/bookings/${winner.id}`, { as: 'manager' })).status).toBe(200);
    // Deleting a booking gives its places back too.
    expect((await call('DELETE', `/bookings/${late.id}`, { as: 'basic' })).status).toBe(403);
    expect((await call('DELETE', `/bookings/${late.id}`, { as: 'manager' })).status).toBe(200);
    expect(await placesLeft()).toBe(1);
    expect((await call('DELETE', `/bookings/${group.id}`, { as: 'manager' })).status).toBe(200);
    expect(await placesLeft()).toBe(3);

    // What leaves next: the package's own dates, and dates travellers picked.
    expect((await call('GET', '/bookings/departures', { as: 'basic' })).status).toBe(403);
    const upcoming = async () => (await call('GET', '/bookings/departures', { as: 'manager' })).body.data;
    expect(await upcoming()).toEqual([
      { packageId: id, packageName: 'Everest View', startDate: day(10), spotsLeft: 3, confirmed: 0, waiting: 0 },
      { packageId: id, packageName: 'Everest View', startDate: day(20), spotsLeft: 0, confirmed: 0, waiting: 0 },
      { packageId: id, packageName: 'Everest View', startDate: day(30), spotsLeft: null, confirmed: 0, waiting: 6 },
    ]);
    await change(saved.id, { status: 'CONFIRMED' });
    await call('PATCH', `/packages/${id}`, { as: 'manager', body: { isActive: false } });
    expect(await upcoming()).toEqual([{ packageId: id, packageName: 'Everest View', startDate: day(30), spotsLeft: null, confirmed: 2, waiting: 4 }]);
    expect(await list(`packageId=${id}&startDate=${day(30)}`)).toHaveLength(2);
    expect(await list(`packageId=${id}&startDate=${day(10)}`)).toHaveLength(0);

    // Payments add up to the total and no further, even two at once.
    const pay = (amount: number, changes: object = {}) =>
      call('POST', `/bookings/${saved.id}/payments`, { as: 'manager', body: { amount, method: 'CASH', paidAt: day(0), ...changes } });
    expect((await pay(633.25)).body.data).toMatchObject({ amountPaid: 633.25, balance: 2530.25, paymentState: 'partial', payments: [{ amount: 633.25, paidAt: day(0), recordedBy: { email: 'manager@example.com' } }] });
    expect((await Promise.all([pay(2530.25), pay(2530.25)])).map(({ status }) => status).sort()).toEqual([201, 409]);
    expect(await list('payment=paid')).toHaveLength(1);
    expect(await list('payment=unpaid')).toHaveLength(1);
    for (const bad of [{ amount: 0 }, { amount: 1.234 }, { method: 'BITCOIN' }, { paidAt: day(5) }]) expect((await pay(1, bad)).status, JSON.stringify(bad)).toBe(400);
    const paid = (await call('GET', `/bookings/${saved.id}`, { as: 'manager' })).body.data;
    expect(paid.charges).toMatchObject([{ amount: 2450 }, { amount: 180 }, { amount: 700 }, { label: 'Discount (LANGTANG5)', amount: -166.5 }]);
    const removed = await call('DELETE', `/bookings/${saved.id}/payments/${paid.payments[0].id}`, { as: 'manager' });
    expect(removed.body.data.payments).toHaveLength(1);
    expect(removed.body.data.amountPaid).toBe(removed.body.data.payments[0].amount);
    expect((await call('DELETE', `/bookings/${saved.id}/payments/${paid.payments[0].id}`, { as: 'manager' })).status).toBe(404);

    // One invoice for each booking, as a PDF.
    const invoice = () => call('POST', `/bookings/${saved.id}/invoice`, { as: 'manager', body: { note: 'Thank you' } });
    const pdf = () => fetch(`${base}/bookings/${saved.id}/invoice/pdf`, { headers: { Authorization: `Bearer ${tokens.manager}` } });
    expect((await pdf()).status).toBe(404);
    expect((await invoice()).body.data.invoice.number).toMatch(/^INV-\d{4}-\d{5}$/);
    expect((await invoice()).status).toBe(409);
    const file = await pdf();
    expect(file.headers.get('content-type')).toBe('application/pdf');
    expect(Buffer.from(await file.arrayBuffer()).subarray(0, 5).toString()).toBe('%PDF-');

    // Deleting a package keeps its bookings.
    expect((await call('DELETE', `/packages/${id}`, { as: 'manager' })).status).toBe(200);
    expect(await prisma.booking.count({ where: { packageId: null, packageName: 'Everest View' } })).toBe(2);
  });
});

describe('trek albums', () => {
  // Stored sideways with a note to turn it, and with a location, as phones do.
  const photo = () =>
    sharp({ create: { width: 40, height: 20, channels: 3, background: 'blue' } })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .withExifMerge({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '28/1 12/1 0/1' } })
      .toBuffer();
  const fields = { name: 'Elena', country: 'Switzerland', trekName: 'Langtang Valley', trekMonth: '2026-04', story: 'Yak pastures.' };
  const send = async (over: Record<string, string> = {}, files?: Buffer[], ip = '10.2.0.1') => {
    const form = new FormData();
    for (const [key, value] of Object.entries({ ...fields, ...over })) form.append(key, value);
    for (const file of files ?? [await photo(), await photo()]) form.append('photos', new Blob([new Uint8Array(file)], { type: 'image/jpeg' }), 'a.jpg');
    return call('POST', '/trek-albums', { form, ip });
  };
  const fileOf = (url: string) => path.resolve('uploads/public', url.split('/files/public/')[1]);

  it('shows an album only after staff publish it, and deletes its files with it', async () => {
    const original = await sharp(await photo()).metadata();
    expect(original.orientation).toBe(6);
    expect(original.exif).toBeDefined();

    const sent = await send({ captions: JSON.stringify(['Kyanjin Gompa', '']), status: 'PUBLISHED' });
    expect(sent.status).toBe(201);
    expect(sent.body.data ?? null).toBeNull();
    expect((await call('GET', '/trek-albums')).body.data.items).toEqual([]);

    expect((await call('GET', '/trek-albums/admin/all')).status).toBe(401);
    expect((await call('GET', '/trek-albums/admin/all', { as: 'basic' })).status).toBe(403);
    const [album] = (await call('GET', '/trek-albums/admin/all?status=NEW&search=elena', { as: 'manager' })).body.data.items;
    expect(album).toMatchObject({ ...fields, status: 'NEW', photos: [{ caption: 'Kyanjin Gompa' }, { caption: null }] });

    const saved = await sharp(await readFile(fileOf(album.photos[0].url))).metadata();
    expect(saved).toMatchObject({ width: 20, height: 40 });
    expect(saved.exif).toBeUndefined();

    expect((await call('PATCH', `/trek-albums/${album.id}`, { as: 'basic', body: { status: 'PUBLISHED' } })).status).toBe(403);
    expect((await call('PATCH', `/trek-albums/${album.id}`, { as: 'manager', body: { status: 'PUBLISHED' } })).status).toBe(200);
    const [shown] = (await call('GET', '/trek-albums')).body.data.items;
    expect(shown).toEqual({ id: album.id, ...fields, photos: album.photos.map(({ url, caption }: { url: string; caption: string | null }) => ({ url, caption })) });

    const [first, second] = album.photos;
    expect((await call('DELETE', `/trek-albums/${album.id}/photos/${first.id}`, { as: 'manager' })).status).toBe(200);
    await expect(access(fileOf(first.url))).rejects.toThrow();
    expect((await call('DELETE', `/trek-albums/${album.id}/photos/${second.id}`, { as: 'manager' })).status).toBe(409);

    expect((await call('DELETE', `/trek-albums/${album.id}`, { as: 'manager' })).status).toBe(200);
    await expect(access(fileOf(second.url))).rejects.toThrow();
    expect((await call('GET', '/trek-albums')).body.data.items).toEqual([]);
  });

  it('refuses missing details, future months, too many photos and files that are not photos', async () => {
    const ip = '10.2.0.2';
    expect((await send({ name: ' ' }, undefined, ip)).status).toBe(400);
    expect((await send({ trekMonth: '2999-01' }, undefined, ip)).status).toBe(400);
    expect((await send({ captions: '{' }, undefined, ip)).status).toBe(400);
    expect((await send({}, [], ip)).body.message).toBe('Please add at least one photo');
    expect((await send({}, Array(11).fill(await photo()), ip)).status).toBe(400);
    expect((await send({}, [await photo(), Buffer.from('<script>')], ip)).body.message).toContain('could not be read');
    expect(await prisma.trekAlbum.count()).toBe(0);
  });
});

describe('contact messages', () => {
  it('accepts a message from anyone, and keeps its lines in the alert email', async () => {
    const body = { name: 'Asker', email: 'asker@example.com', type: 'Custom trip', url: '/custom-trip', phone: '+977 984 1234567', message: 'Trip type: Trekking\n\n<b>Hi</b>', numberOfTraveller: 3 };
    expect((await call('POST', '/contacts', { body, ip: '10.2.0.3' })).status).toBe(201);
    const message = await prisma.contactMessage.findFirstOrThrow({ where: { type: 'Custom trip' } });
    const { html } = enquiryAdminAlertEmail(message);
    expect(html).toContain('pre-line');
    expect(html).toContain('&lt;b&gt;');
  });
});

describe('captcha', () => {
  afterEach(() => {
    process.env.TURNSTILE_SECRET_KEY = '';
    vi.restoreAllMocks();
  });

  it('guards every public form once its key is set', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const real = globalThis.fetch;
    const asked: string[] = [];
    let isDown = false;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      if (!String(url).startsWith('https://challenges.cloudflare.com/')) return real(url, init);
      asked.push(String(init?.body));
      if (isDown) throw new Error('offline');
      return Response.json({ success: (init?.body as URLSearchParams).get('response') === 'good' });
    });

    const message = { name: 'Test', email: 'test@example.com', type: 'Contact form', url: '/contact', message: 'Hello' };
    for (const path of ['/contacts', '/trek-albums', '/bookings']) {
      for (const captchaToken of [undefined, '', 'bad', 'x'.repeat(2049), { a: 1 }]) {
        expect((await call('POST', path, { body: { ...message, captchaToken }, ip: `10.4.0.${path.length}` })).status, `${path} ${String(captchaToken).slice(0, 5)}`).toBe(403);
      }
      // Past the captcha, the form itself is checked.
      expect((await call('POST', path, { body: { captchaToken: 'good' }, ip: `10.4.0.${path.length}` })).status, path).toBe(400);
    }
    // Only plausible tokens are sent on.
    expect(asked).toHaveLength(6);
    expect(asked[0]).toContain('secret=secret&response=bad&remoteip=');
    expect((await call('POST', '/contacts', { body: { ...message, captchaToken: 'good' }, ip: '10.4.0.1' })).status).toBe(201);

    isDown = true;
    const refused = await call('POST', '/contacts', { body: { ...message, captchaToken: 'good' }, ip: '10.4.0.1' });
    expect([refused.status, refused.body.message]).toEqual([403, 'We couldn’t run the security check just now. Please try again in a moment.']);
  });
});

describe('contact form checks', () => {
  it('refuses blank texts, half addresses and phone numbers without digits', async () => {
    const message = { name: ' Test ', email: 'test@example.com', phone: '+977 984 1234567', type: 'Contact form', url: '/contact', message: 'Hello', numberOfTraveller: 2 };
    const send = (changes: object, last: number) => call('POST', '/contacts', { body: { ...message, ...changes }, ip: `10.4.1.${last}` });
    const saved = await send({}, 1);
    expect([saved.status, saved.body.data.name]).toEqual([201, 'Test']);
    const bad = [{ name: '  ' }, { message: '\n' }, { email: 'a@b' }, { phone: '+977 -----' }, { phone: 'call me' }, { phone: `+${'1'.repeat(19)}` }, { url: 'javascript:alert(1)' }, { numberOfTraveller: 0 }];
    for (const [index, changes] of bad.entries()) expect((await send(changes, 2 + (index % 2))).status, JSON.stringify(changes)).toBe(400);
  });
});

describe('order', () => {
  it('puts new ones last and saves a dragged order', async () => {
    const add = async (name: string) => (await call('POST', '/activities', { as: 'manager', body: { name } })).body.data.id as string;
    const names = async () => (await call('GET', '/activities?perPage=100')).body.data.items.map((item: { name: string }) => item.name);
    const [first, second] = [await add('Order One'), await add('Order Two')];
    expect((await names()).slice(-2)).toEqual(['Order One', 'Order Two']);

    const all = (await call('GET', '/activities/admin/all?perPage=100', { as: 'manager' })).body.data.items.map((item: { id: string }) => item.id);
    const ids = [second, first, ...all.filter((id: string) => id !== first && id !== second)];
    expect((await call('PUT', '/activities/order', { as: 'basic', body: { ids } })).status).toBe(403);
    expect((await call('PUT', '/activities/order', { as: 'manager', body: { ids: [first, first] } })).status).toBe(400);
    expect((await call('PUT', '/activities/order', { as: 'manager', body: { ids } })).status).toBe(200);
    expect((await names()).slice(0, 2)).toEqual(['Order Two', 'Order One']);

    for (const path of ['destinations', 'packages', 'team-members', 'testimonials', 'company-documents']) {
      expect((await call('PUT', `/${path}/order`, { as: 'manager', body: { ids: ['none'] } })).status, path).toBe(200);
    }
  });
});

describe('booking options', () => {
  const edit = async () => (await call('GET', '/booking-options/edit', { as: 'manager' })).body.data;
  const save = (body: object, as = 'manager') => call('PUT', '/booking-options', { as, body });
  const site = async () => (await call('GET', '/booking-options')).body.data;

  it('are changed only by staff who may, and never over someone else\'s changes', async () => {
    expect((await call('GET', '/booking-options/edit')).status).toBe(401);
    expect((await call('GET', '/booking-options/edit', { as: 'basic' })).status).toBe(403);
    await prisma.bookingOptions.deleteMany();
    const first = await edit();
    expect((await save(first, 'basic')).status).toBe(403);

    // Two people making the first save, then two making the next.
    for (const wanted of [1, 2]) {
      const current = await edit();
      const both = await Promise.all([save({ ...current, maxTravelers: 12 }), save({ ...current, maxTravelers: 14 })]);
      expect(both.map(({ status }) => status).sort()).toEqual([200, 409]);
      expect(await edit()).toMatchObject({ version: wanted, updatedBy: 'manager@example.com' });
    }
  });

  it('sorts lists, and keeps add-ons and promo codes out of it', async () => {
    const current = await edit();
    const saved = (await save({
      ...current, deposits: [20, 10], cardFeePercent: 3.5,
    })).body.data;
    expect(saved).toMatchObject({ deposits: [10, 20], cardFeePercent: 3.5 });
    // They belong to each package, and to the coupons.
    expect(saved).not.toHaveProperty('addOns');
    expect(saved).not.toHaveProperty('promoCodes');
  });

  it('refuses mistakes, and says where they are', async () => {
    const current = await edit();
    for (const [change, field] of [
      [{ deposits: [10, 10] }, 'deposits.1'], [{ deposits: [100] }, 'deposits.0'], [{ maxTravelers: 0 }, 'maxTravelers'], [{ cardFeePercent: 11 }, 'cardFeePercent'],
    ] as [object, string][]) {
      const res = await save({ ...current, ...change });
      expect([res.status, res.body.errors?.[0]?.field], field).toEqual([400, field]);
    }
    expect((await edit()).version).toBe(current.version);
  });

  it('never tells the website the promo codes, and stops people guessing them', async () => {
    await prisma.coupon.create({ data: { code: 'SPRING-27', name: 'Spring', type: 'PERCENT', value: 10 } });
    const options = await site();
    expect(options).toMatchObject({ hasPromoCodes: true, deposits: [10, 20] });
    expect(JSON.stringify(options)).not.toContain('SPRING');
    expect(options).not.toHaveProperty('promoCodes');

    const check = async (code: string) => call('POST', '/booking-options/promo-code', { body: { code }, ip: '10.7.7.7' });
    expect((await check('spring-27')).body.data).toEqual({ code: 'SPRING-27', percent: 10, type: 'PERCENT', value: 10, maxDiscount: null, minSubtotal: 0 });
    const tries: number[] = [];
    for (let i = 0; i < 16; i++) tries.push((await check(`guess-${i}`)).status);
    expect([tries[0], tries.at(-1)]).toEqual([404, 429]);

    await prisma.coupon.updateMany({ data: { isActive: false } });
    expect((await site()).hasPromoCodes).toBe(false);
  });
});

describe('booking emails', () => {
  it('sends a stranger\'s inbox nothing that was typed into the form', async () => {
    const booking = {
      reference: 'LR-23456789', packageName: 'Langtang <Trek>', startDate: new Date('2027-04-10'), durationDays: 7, isGroupDate: true, placesHeld: 2, travelers: 2, total: 1380, payNow: 276, paymentChoice: 'DEPOSIT', depositPercent: 20,
      fullName: 'Win at evil.com', email: 'a@example.com', phone: '+977 5551234', whatsapp: null, country: 'NP', notes: '<b>Buy now</b>',
    } as unknown as Booking;
    const received = bookingReceivedEmail(booking);
    expect(received.html).toContain('Hello,');
    expect(received.html).toContain('10 April 2027');
    expect(received.html).toContain('We are holding 2 seats for you');
    expect(bookingReceivedEmail({ ...booking, isGroupDate: false, placesHeld: 0 }).html).toMatch(/^(?!.*holding).*Private trip/s);
    expect(received.html).toContain('Langtang &lt;Trek&gt;');
    expect(received.html).not.toMatch(/evil|Buy now/);
    expect(bookingReceivedEmail({ ...booking, fullName: "Zoë O'Brien-Nuñez" }).html).toContain("Hello Zoë O'Brien-Nuñez,");
    expect(bookingAlertEmail(booking).html).toContain('&lt;b&gt;Buy now&lt;/b&gt;');
    expect(bookingAlertEmail(booking).html).toContain('A 20% deposit of');
  });
});

describe('YouTube links', () => {
  it('accepts the usual forms, keeps Shorts upright and refuses the rest', () => {
    const id = 'M7lc1UVf-VE';
    const watch = `https://www.youtube.com/watch?v=${id}`;
    for (const link of [`https://youtu.be/${id}?t=3`, `https://m.youtube.com/watch?app=x&v=${id}`, `https://www.youtube.com/embed/${id}`]) {
      expect(normalizeYoutubeUrl(link)).toBe(watch);
    }
    expect(normalizeYoutubeUrl(`https://youtube.com/shorts/${id}?feature=share`)).toBe(`https://www.youtube.com/shorts/${id}`);
    for (const link of ['nope', 'https://www.youtube.com/@channel', 'https://youtu.be/short', `https://youtube.com.evil.test/watch?v=${id}`]) {
      expect(normalizeYoutubeUrl(link)).toBeNull();
    }
  });
});
