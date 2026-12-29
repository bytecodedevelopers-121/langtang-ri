import { z } from 'zod';

const version = z.number().int().positive();

// Drafts may be unfinished, so this only keeps out what could never be right. `findProblems` checks the rest on publish.
const value = z.union([z.string().max(20_000), z.array(z.record(z.string().max(40), z.string().max(20_000))).max(50)]);

export const SaveDraftDto = z.object({
  version,
  content: z.object({
    seo: z.object({ title: z.string().max(500), description: z.string().max(1000) }),
    sections: z
      .array(z.object({ type: z.string().max(40), visible: z.boolean(), data: z.record(z.string().max(40), value) }))
      .max(40)
      .refine((sections) => new Set(sections.map(({ type }) => type)).size === sections.length, 'A section is listed twice'),
  }),
});

export const VersionDto = z.object({ version });

export type SaveDraftDtoType = z.infer<typeof SaveDraftDto>;
