import { Prisma } from '@prisma/client';
import { ApiError } from '../common/exceptions/api-error';

/**
 * Attachment / Meta / UrlInfo are polymorphic (ownerType + ownerId, no FK),
 * so the database won't cascade them when an owner row is deleted. Every
 * hard delete has to sweep them by hand or they're left orphaned (an
 * orphaned UrlInfo would also keep squatting on its slug).
 *
 * The Media files behind the attachments are deliberately left alone —
 * Media is a shared library and the same file can be attached elsewhere.
 */
export async function deleteOwnedRows(tx: Prisma.TransactionClient, ownerType: string, ownerIds: string[]) {
  if (ownerIds.length === 0) return;
  const where = { ownerType, ownerId: { in: ownerIds } };
  await tx.attachment.deleteMany({ where });
  await tx.meta.deleteMany({ where });
  await tx.urlInfo.deleteMany({ where });
}

/**
 * True when a delete was refused because other rows still point at this one.
 * Postgres 18 reports a `Restrict` key as 23001 (older versions: 23503), which
 * Prisma's driver doesn't turn into P2003, so both forms are checked.
 */
function isStillReferenced(err: unknown): boolean {
  if (err instanceof Prisma.PrismaClientKnownRequestError) return err.code === 'P2003';
  return (err as { cause?: { originalCode?: string } } | null)?.cause?.originalCode === '23001';
}

/** Runs a delete, answering with a 409 instead of a raw 500 when other records still use the item. */
export async function runHardDelete<T>(
  fn: () => Promise<T>,
  message = 'Cannot delete permanently: other records still reference this item',
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isStillReferenced(err)) throw new ApiError(409, message);
    throw err;
  }
}

export function assertInTrash(item: { deletedAt: Date | null } | null | undefined, label: string) {
  if (!item) throw new ApiError(404, `${label} not found`);
  if (!item.deletedAt) throw new ApiError(409, `${label} must be moved to Trash before it can be deleted permanently`);
}
