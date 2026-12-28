import path from 'path';
import fs from 'fs/promises';

export const PUBLIC_ROOT = path.resolve(process.cwd(), 'uploads', 'public');

export async function ensureUploadFolders(): Promise<void> {
  await fs.mkdir(PUBLIC_ROOT, { recursive: true });
}
