import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../exceptions/api-error';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// 403, because the website shows visitors the message of that status as it is.
const failed = () => new ApiError(403, 'The security check didn’t pass. Please try again.');

/** Cloudflare's published test keys let everything through, or nothing. */
const isTestKey = (secret: string) => /^[123]x0{10}/.test(secret);

/** What is wrong with the captcha settings of a live site, or null. */
export function captchaProblem(): string | null {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return 'TURNSTILE_SECRET_KEY is not set, so the public forms have no captcha.';
  return isTestKey(secret) ? 'TURNSTILE_SECRET_KEY is a test key, so the captcha stops nobody.' : null;
}

/** Cloudflare Turnstile check for the public forms. Skipped when TURNSTILE_SECRET_KEY is unset, so local dev works without it. */
export const verifyCaptcha = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return next();

  const token: unknown = req.body?.captchaToken;
  // Cloudflare's tokens have at most 2048 characters.
  if (typeof token !== 'string' || !token || token.length > 2048) return next(failed());

  const params = new URLSearchParams({ secret, response: token });
  if (req.ip) params.append('remoteip', req.ip);
  try {
    const response = await fetch(VERIFY_URL, { method: 'POST', body: params, signal: AbortSignal.timeout(8_000) });
    const { success, 'error-codes': codes } = (await response.json()) as { success: boolean; 'error-codes'?: string[] };
    if (success) return next();
    // Our mistake, not the visitor's: it would otherwise look like a quiet day.
    if (codes?.some((code) => code.endsWith('-input-secret'))) console.error('[captcha] Cloudflare refused TURNSTILE_SECRET_KEY. No form can be sent until it is corrected.');
    next(failed());
  } catch (error) {
    console.error('[captcha] Cloudflare did not answer:', error instanceof Error ? error.message : error);
    next(new ApiError(403, 'We couldn’t run the security check just now. Please try again in a moment.'));
  }
};
