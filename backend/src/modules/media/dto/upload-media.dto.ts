import { z } from 'zod';

export const UploadMediaDto = z.object({
  altText: z.string().optional(),
  // Storage subfolder under uploads/public/ (e.g. "blog"). No slashes or dots.
  folder: z
    .string()
    .regex(/^[a-zA-Z0-9-]+$/, 'folder must contain only letters, digits, and hyphens')
    .max(50)
    .optional(),
});

export type UploadMediaDtoType = z.infer<typeof UploadMediaDto>;
