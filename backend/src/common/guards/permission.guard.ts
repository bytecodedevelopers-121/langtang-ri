import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../exceptions/api-error';

/** Passes if the user holds any one of the permissions, e.g. authorize('read:user'). Super admins always pass. */
export const authorize = (...requiredPermissions: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (req.user.isSuperAdmin) return next();

    const { permissions } = req.user;
    if (!requiredPermissions.some((p) => permissions.includes(p))) {
      return next(new ApiError(403, `Access denied. Required: ${requiredPermissions.join(' or ')}`));
    }
    next();
  };
};
