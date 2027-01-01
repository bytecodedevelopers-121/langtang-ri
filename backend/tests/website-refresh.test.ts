import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import prisma from '../src/config/prisma';
import { setFrontendRefresh } from '../src/lib/revalidate-frontend';
import { MenuTypeRepository, MenuTypeService } from '../src/modules/menu-type';
import { PackageRepository, PackageService } from '../src/modules/package';

const KEY = 'refresh-test';
let refreshed: string[] = [];

const clean = async () => {
  await prisma.package.deleteMany({ where: { slug: KEY } });
  await prisma.destination.deleteMany({ where: { slug: KEY } });
  await prisma.activity.deleteMany({ where: { slug: KEY } });
  await prisma.menuType.deleteMany({ where: { key: { startsWith: KEY } } });
};

beforeEach(async () => {
  await clean();
  setFrontendRefresh(async (tags) => void refreshed.push(...tags));
  refreshed = [];
});
afterAll(async () => {
  await clean();
  await prisma.$disconnect();
});

describe('edits that the website must hear about', () => {
  it('a saved departure is public, and refreshes the packages', async () => {
    const link = { name: KEY, slug: KEY };
    const [destination, activity] = [await prisma.destination.create({ data: link }), await prisma.activity.create({ data: link })];
    const { id } = await prisma.package.create({ data: { ...link, price: 800, durationDays: 5, destinationId: destination.id, activityId: activity.id } });
    const service = new PackageService(new PackageRepository(prisma));

    await service.replaceDepartures(id, { departures: [{ startDate: '2099-04-10', price: null, spotsLeft: 10 }] });
    expect(refreshed).toEqual(['packages']);
    expect((await service.findBySlugPublic(KEY)).departures).toMatchObject([{ price: 800, spotsLeft: 10 }]);
  });

  it('a menu type decides which menu the website finds', async () => {
    const service = new MenuTypeService(new MenuTypeRepository(prisma));
    const { id } = await service.create({ name: KEY, key: KEY });
    await service.update(id, { key: `${KEY}-2` });
    await service.remove(id);
    await service.restore(id);
    expect(refreshed).toEqual(['navigation', 'navigation', 'navigation']);
  });
});
