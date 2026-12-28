import { AttachmentRole, PrismaClient } from '@prisma/client';

/**
 * Storage path of each owner's main image. `preferredRoles` is in priority order.
 * Paths are raw; use toAbsolutePublicFileUrl to turn one into a URL.
 */
export async function findAttachmentImagePaths(
  prisma: PrismaClient,
  ownerType: string,
  ownerIds: string[],
  preferredRoles: AttachmentRole[],
): Promise<Map<string, string>> {
  if (ownerIds.length === 0) return new Map();

  const attachments = await prisma.attachment.findMany({
    where: { ownerType, ownerId: { in: ownerIds }, role: { in: preferredRoles } },
    include: { media: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  const paths = new Map<string, string>();
  const pathRoleRank = new Map<string, number>();
  for (const attachment of attachments) {
    const rank = preferredRoles.indexOf(attachment.role);
    const currentRank = pathRoleRank.get(attachment.ownerId);
    // Keep whichever attachment already recorded for this owner unless
    // this one outranks it (lower index in preferredRoles = higher
    // priority) — a same-rank duplicate keeps the first (lowest
    // sortOrder) one seen.
    if (currentRank !== undefined && currentRank <= rank) continue;
    paths.set(attachment.ownerId, attachment.media.fullPath);
    pathRoleRank.set(attachment.ownerId, rank);
  }
  return paths;
}
