import { z } from 'zod';
import { PackageBasicsDto } from './create-package.dto';

/** Empty text is saved as nothing, so that the website falls back to its own. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((text) => text || null);

/** Only when editing: a new package gets its address from its name. */
const PackageSeoDto = z.object({
  /** The last part of the page's address. */
  slug: z
    .string()
    .trim()
    .max(150)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'The address can only have small letters (a-z), numbers and single hyphens'),
  metaTitle: optionalText(120),
  metaDescription: optionalText(320),
  imageAlt: optionalText(200),
});

export const UpdatePackageDto = PackageBasicsDto.extend(PackageSeoDto.shape).partial();

export type UpdatePackageDtoType = z.infer<typeof UpdatePackageDto>;
