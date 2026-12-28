import { Request } from 'express';

// Public URL for a file stored under PUBLIC_ROOT, served by express.static
// at /files/public/* (see app.ts). `storagePath` is the relative path saved
// on a Media record (e.g. "media/<uuid>.jpg").
// Media can also point at an online image (seeded demo content): an absolute URL is returned untouched.
const isOnlineUrl = (value: string): boolean => /^https?:\/\//i.test(value);

export const toPublicFileUrl = (storagePath: string): string =>
  isOnlineUrl(storagePath) ? storagePath : `/files/public/${storagePath}`;

// Absolute, because the website and admin run on different origins from this API.
export const toAbsolutePublicFileUrl = (req: Request, storagePath: string): string =>
  isOnlineUrl(storagePath) ? storagePath : `${req.protocol}://${req.get('host')}${toPublicFileUrl(storagePath)}`;

/** Turns one raw storage-path field into an absolute URL (or null). */
export function withAbsoluteImageField<T extends Record<K, string | null>, K extends string>(
  req: Request,
  item: T,
  key: K,
): T {
  const value = item[key];
  return { ...item, [key]: value ? toAbsolutePublicFileUrl(req, value) : null } as T;
}
