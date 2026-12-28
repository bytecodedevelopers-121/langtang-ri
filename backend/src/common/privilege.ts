import { ApiError } from './exceptions/api-error';
import type { AuthUserPayload } from './guards/jwt.guard';

/**
 * Stops staff from gaining access they don't have: only a super admin can hand out,
 * or act on an account holding, a permission the actor lacks.
 */
export function assertWithinPrivilege(actor: AuthUserPayload, permissions: string[]): void {
  if (actor.isSuperAdmin) return;
  if (permissions.some((p) => !actor.permissions.includes(p))) {
    throw new ApiError(403, 'You cannot manage access beyond your own permissions');
  }
}
