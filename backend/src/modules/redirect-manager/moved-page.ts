import { Prisma } from '@prisma/client';
import { redirectSourceCandidates } from './redirect-manager.utils';

/** Matches the tag in frontend/src/lib/seo/redirect-or-not-found.ts. */
export const REDIRECTS_TAG = 'redirects';

/**
 * Sends visitors of a page's old address on to its new one. Call it in the transaction that changes the address.
 * Redirects that led to the old address now go straight to the new one, so they never form a chain.
 */
export async function redirectMovedPage(tx: Prisma.TransactionClient, from: string, to: string): Promise<void> {
  // The new address is a page now, so nothing may lead away from it.
  await tx.redirectManager.deleteMany({ where: { source: { in: redirectSourceCandidates(to) } } });
  await tx.redirectManager.updateMany({ where: { destination: { in: redirectSourceCandidates(from) } }, data: { destination: to } });
  await tx.redirectManager.upsert({
    where: { source: from },
    create: { source: from, destination: to },
    update: { destination: to, isPermanent: true, redirectStatus: true },
  });
}
