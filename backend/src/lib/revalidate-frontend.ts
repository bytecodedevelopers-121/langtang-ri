import env from '../config/env';

/**
 * Tells the public website that cached tags/paths are stale (POST /api/revalidate).
 * Fire-and-forget: failures are logged and never fail the write that triggered it.
 * Skipped when REVALIDATION_SECRET is unset.
 */
export async function revalidateFrontendTags(tags: string[], paths: string[] = []): Promise<void> {
  if (!env.REVALIDATION_SECRET) return;
  if (process.env.NODE_ENV === 'production' && !process.env.PUBLIC_SITE_URL) {
    console.error('revalidateFrontendTags: PUBLIC_SITE_URL is not set in production, so the default (localhost) will be called and the site will keep serving stale pages', { tags, paths });
  }

  // One retry: a single dropped request (frontend restarting, brief network error) would otherwise leave stale pages until the time-based fallback.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(`${env.PUBLIC_SITE_URL}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-secret': env.REVALIDATION_SECRET,
        },
        body: JSON.stringify({ tags, paths }),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return;
      console.error(`revalidateFrontendTags: frontend responded ${response.status} (attempt ${attempt})`, { tags, paths, url: env.PUBLIC_SITE_URL });
      if (response.status === 401) return; // wrong secret: retrying won't help
    } catch (err) {
      console.error(`revalidateFrontendTags: request failed (attempt ${attempt})`, { tags, paths, url: env.PUBLIC_SITE_URL, err });
    }
  }
}
