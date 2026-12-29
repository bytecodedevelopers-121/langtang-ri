import path from 'path';
import fs from 'fs/promises';
import { PUBLIC_ROOT } from '../../config/storage';
import { ApiError } from '../../common/exceptions/api-error';
import { processImage, type ImagePreset } from '../../lib/imageProcessor';
import { sanitizeStoragePath } from '../../lib/sanitize';

/** Saves and deletes files under uploads/public. Callers must build paths server-side. */
export class FilesService {
  private resolveSafe(storagePath: string): { safe: string; resolved: string } {
    const safe = sanitizeStoragePath(storagePath);
    const resolved = path.resolve(PUBLIC_ROOT, safe);
    if (!resolved.startsWith(PUBLIC_ROOT + path.sep)) {
      throw new ApiError(403, 'Invalid file path');
    }
    return { safe, resolved };
  }

  /** `basePath` has no extension: the one that fits the picture is added. */
  async savePublicImage(
    buffer: Buffer,
    basePath: string,
    preset: ImagePreset,
  ): Promise<{ path: string; width: number; height: number; mime: string }> {
    const { buffer: compressed, width, height, extension } = await processImage(buffer, preset);
    const { safe, resolved } = this.resolveSafe(`${basePath}.${extension}`);
    await fs.mkdir(path.dirname(resolved), { recursive: true });
    await fs.writeFile(resolved, compressed);
    return { path: safe, width, height, mime: extension === 'webp' ? 'image/webp' : 'image/jpeg' };
  }

  /** Videos are saved as-is: sharp only understands images. */
  async savePublicRaw(buffer: Buffer, storagePath: string): Promise<{ path: string }> {
    const { safe, resolved } = this.resolveSafe(storagePath);
    await fs.mkdir(path.dirname(resolved), { recursive: true });
    await fs.writeFile(resolved, buffer);
    return { path: safe };
  }

  async deletePublic(storagePath: string): Promise<void> {
    const { resolved } = this.resolveSafe(storagePath);
    try {
      await fs.unlink(resolved);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw new ApiError(500, 'Failed to delete file');
      }
    }
  }
}
