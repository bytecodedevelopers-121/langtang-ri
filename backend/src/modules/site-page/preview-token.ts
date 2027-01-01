import jwt from 'jsonwebtoken';
import env from '../../config/env';
import { ApiError } from '../../common/exceptions/api-error';

const AUDIENCE = 'website-preview';

/** Lets the website read one page's draft, and nothing else. It holds no user, so it can't be used to sign in. */
export const signPreviewToken = (page: string) => jwt.sign({ page }, env.JWT_SECRET, { audience: AUDIENCE, expiresIn: '4h' });

export function assertPreviewToken(token: string | undefined, page: string): void {
  try {
    const payload = jwt.verify(token ?? '', env.JWT_SECRET, { audience: AUDIENCE });
    if (typeof payload === 'object' && payload.page === page) return;
  } catch {
    // Answered below.
  }
  throw new ApiError(401, 'This preview has expired. Open it again from the admin.');
}
