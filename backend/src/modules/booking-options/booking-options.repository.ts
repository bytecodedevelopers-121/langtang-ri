import { Prisma, PrismaClient } from '@prisma/client';
import type { BookingOptionsData } from './types';

/** There is only ever this row. */
const ID = 1;
const include = { updatedBy: { select: { firstName: true, lastName: true, email: true } } } satisfies Prisma.BookingOptionsInclude;

const json = (list: object[]) => list as unknown as Prisma.InputJsonValue;

export class BookingOptionsRepository {
  constructor(private prisma: PrismaClient) {}

  find() {
    return this.prisma.bookingOptions.findUnique({ where: { id: ID }, include });
  }

  /** False when someone else has saved since `version`, which is 0 before the first save. */
  async save(version: number, options: BookingOptionsData, updatedById: string): Promise<boolean> {
    const data = {
      ...options,
      addOns: json(options.addOns),
      groupDiscounts: json(options.groupDiscounts),
      promoCodes: json(options.promoCodes),
      updatedById,
    };
    const { count } =
      version === 0
        ? await this.prisma.bookingOptions.createMany({ data: { ...data, id: ID }, skipDuplicates: true })
        : await this.prisma.bookingOptions.updateMany({ where: { id: ID, version }, data: { ...data, version: { increment: 1 } } });
    return count === 1;
  }
}
