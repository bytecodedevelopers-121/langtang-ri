import { z } from 'zod';
import { requiredRichText } from '../../../common/dto/rich-text';
import { heading, image, intro, labelledLines, optionalText, text, wholeNumber } from './fields';

const ADD_ONE = 'Add at least one';
const notes = z.array(z.object({ label: text(60), text: text(500) })).min(1, ADD_ONE).max(12);
const amount = text(30);

/** What each section needs before it can be published. */
export const permitsSectionSchemas = {
  hero: z.object({ heading: text(60), intro, image }),
  parks: z.object({
    heading,
    intro,
    items: z
      .array(
        z.object({
          name: text(100),
          location: text(100),
          description: text(500),
          guide: z.enum(['required', 'optional'], 'Please choose one'),
          permits: labelledLines(8),
          bestSeasons: text(200),
          heritageSites: optionalText(200),
        }),
      )
      .min(1, ADD_ONE)
      .max(20),
  }),
  peaks: z.object({
    heading,
    intro,
    items: z
      .array(z.object({ name: text(60), height: wholeNumber, range: text(60), spring: wholeNumber, autumn: wholeNumber, winter: wholeNumber, summer: wholeNumber }))
      .min(1, ADD_ONE)
      .max(50),
    processHeading: heading,
    process: notes,
  }),
  restricted: z.object({
    heading,
    intro,
    items: z.array(z.object({ name: text(60), tagline: optionalText(60), image, fee: text(40), feeNote: optionalText(120) })).min(1, ADD_ONE).max(20),
  }),
  heritage: z.object({
    heading,
    intro,
    items: z.array(z.object({ name: text(60), text: text(200), image })).min(1, ADD_ONE).max(9),
    fees: z.array(z.object({ name: text(60), foreign: amount, saarc: amount, chinese: amount })).min(1, ADD_ONE).max(40),
  }),
  tips: z.object({ heading, items: notes, text: requiredRichText(2000) }),
} as const;
