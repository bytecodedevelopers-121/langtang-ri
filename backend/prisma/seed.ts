import 'dotenv/config';
import bcrypt from 'bcrypt';
import prisma from './client';
import { seedSamplePackages } from './seed-packages';

// subject -> actions. The permission name is `action:subject`, e.g. "create:user".
// Add a line here for every new module.
const PERMISSIONS: Record<string, string[]> = {
  user: ['create', 'read', 'update', 'delete'],
  role: ['create', 'read', 'update'],
  page: ['create', 'read', 'update', 'delete'],
  website: ['read', 'update', 'publish'],
  media: ['create', 'read', 'update', 'delete'],
  analytics: ['read'],
  category: ['create', 'read', 'update', 'delete'],
  tag: ['create', 'read', 'update', 'delete'],
  blog: ['create', 'read', 'update', 'delete'],
  document: ['create', 'read', 'update', 'delete'],
  team: ['create', 'read', 'update', 'delete'],
  testimonial: ['create', 'read', 'update', 'delete'],
  destination: ['create', 'read', 'update', 'delete'],
  activity: ['create', 'read', 'update', 'delete'],
  package: ['create', 'read', 'update', 'delete'],
  menu: ['create', 'read', 'update', 'delete'],
  settings: ['create', 'read', 'update', 'delete'],
  redirect: ['create', 'read', 'update', 'delete'],
  contact: ['read', 'update', 'delete'],
  album: ['read', 'update', 'delete'],
  booking: ['read', 'update', 'delete'],
  payment: ['create', 'delete'],
  'booking-options': ['read', 'update'],
  coupon: ['create', 'read', 'update', 'delete'],
};

async function seedPermissions() {
  const ids: { id: string }[] = [];
  for (const [subject, actions] of Object.entries(PERMISSIONS)) {
    for (const action of actions) {
      const name = `${action}:${subject}`;
      const { id } = await prisma.permission.upsert({
        where: { action_subject: { action, subject } },
        update: { name },
        create: { action, subject, name },
      });
      ids.push({ id });
    }
  }
  console.log(`✅ ${ids.length} permissions`);
  return ids;
}

async function seedSuperAdmin(permissionIds: { id: string }[]) {
  const role = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: { permissions: { set: permissionIds } },
    create: {
      name: 'Super Admin',
      description: 'Full system access',
      isSystem: true,
      permissions: { connect: permissionIds },
    },
  });

  const email = process.env.SEED_ADMIN_EMAIL;
  if (!email) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env');

  // Never touch an existing account: re-seeding must not reset a changed password.
  if (await prisma.user.findUnique({ where: { email } })) {
    console.log(`✅ Super admin already exists: ${email}`);
    return;
  }

  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 12) throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters');

  await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash(password, 12),
      firstName: 'Super',
      lastName: 'Admin',
      roleId: role.id,
      isSuperAdmin: true,
    },
  });
  console.log(`✅ Super admin created: ${email}`);
}

// Rows the admin panel looks up by key.
async function seedLookups() {
  await prisma.categoryType.upsert({ where: { key: 'blog' }, update: {}, create: { key: 'blog', name: 'Blog' } });
  for (const [key, name] of [['main_menu', 'Main Menu'], ['footer_menu', 'Footer Menu']]) {
    await prisma.menuType.upsert({ where: { key }, update: {}, create: { key, name } });
  }
  console.log('✅ Blog category type and menus');
}

// Only on an empty table, so edits and deletions in the admin are never undone.
async function seedDestinations() {
  if ((await prisma.destination.count()) > 0) return;
  await prisma.destination.createMany({
    data: [
      { slug: 'nepal', name: 'Nepal', tagline: 'Treks, tours and expeditions', sortOrder: 1 },
      { slug: 'tibet', name: 'Tibet', tagline: 'High plateau journeys', sortOrder: 2 },
      { slug: 'bhutan', name: 'Bhutan', tagline: 'Monasteries and valleys', sortOrder: 3 },
    ],
  });
  console.log('✅ Destinations');
}

async function seedActivities() {
  if ((await prisma.activity.count()) > 0) return;
  await prisma.activity.createMany({
    data: [
      { slug: 'trekking', name: 'Trekking', sortOrder: 1 },
      { slug: 'hiking', name: 'Hiking', sortOrder: 2 },
      { slug: 'cycling', name: 'Cycling', sortOrder: 3 },
      { slug: 'jungle-safari', name: 'Jungle Safari', sortOrder: 4 },
      { slug: 'helicopter-tour', name: 'Helicopter Tour', sortOrder: 5 },
    ],
  });
  console.log('✅ Activities');
}

// Ghorepani Poon Hill and five others. `npm run db:seed:packages` adds them next to existing packages.
async function seedPackages() {
  if ((await prisma.package.count()) > 0) return;
  await seedSamplePackages();
}

async function main() {
  await seedSuperAdmin(await seedPermissions());
  await seedLookups();
  await seedDestinations();
  await seedActivities();
  await seedPackages();
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
