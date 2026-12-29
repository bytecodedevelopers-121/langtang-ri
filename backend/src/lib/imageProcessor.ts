import sharp from 'sharp';

export type ImagePreset = 'avatar' | 'contentImage';

type PresetConfig = {
  width: number;
  height: number | null;
  quality: number;
  // 'cover' hard-crops to exactly width x height (headshots/avatars).
  // 'inside' only caps the max width, preserving aspect ratio (article images).
  fit: 'cover' | 'inside';
};

const PRESETS: Record<ImagePreset, PresetConfig> = {
  avatar:       { width: 200,  height: 200, quality: 80, fit: 'cover' },
  contentImage: { width: 1600, height: null, quality: 82, fit: 'inside' },
};

export interface ProcessedImage {
  buffer: Buffer;
  width: number;
  height: number;
  extension: 'jpg' | 'webp';
}

export async function processImage(buffer: Buffer, preset: ImagePreset): Promise<ProcessedImage> {
  const { width, height, quality, fit } = PRESETS[preset];
  // Phones store the photo sideways with a note to turn it. That note is dropped with the rest of the metadata.
  const image = sharp(buffer).autoOrient().resize(width, height, {
    fit,
    position: 'center',
    withoutEnlargement: fit === 'inside',
  });
  // JPEG has no transparency: a see-through logo would get a black background.
  const isSeeThrough = Boolean((await sharp(buffer).metadata()).hasAlpha) && !(await sharp(buffer).stats()).isOpaque;
  const extension = isSeeThrough && preset === 'contentImage' ? 'webp' : 'jpg';
  const outBuffer = await (extension === 'webp' ? image.webp({ quality }) : image.flatten({ background: 'white' }).jpeg({ quality })).toBuffer();
  const { width: outWidth, height: outHeight } = await sharp(outBuffer).metadata();

  return { buffer: outBuffer, width: outWidth ?? width, height: outHeight ?? (height ?? width), extension };
}
