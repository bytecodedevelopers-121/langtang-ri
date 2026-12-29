import { z } from 'zod';
import { requiredRichText } from '../../../common/dto/rich-text';
import { heading, image, intro, optionalText, text } from './fields';

const icon = z.enum(['mission', 'vision', 'values', 'boot', 'person', 'leaf'], 'Please choose a picture');
const points = z.array(z.object({ icon, title: text(60), text: text(200) })).min(1, 'Add at least one').max(6);

/** What each section needs before it can be published. */
export const aboutSectionSchemas = {
  hero: z.object({ heading: text(60), intro, image }),
  story: z.object({
    heading,
    text: requiredRichText(5000),
    image,
    imageAlt: optionalText(200),
    image2: image,
    image2Alt: optionalText(200),
    image3: image,
    image3Alt: optionalText(200),
  }),
  principles: z.object({ items: points }),
  // May be empty: the website then leaves the section out.
  timeline: z.object({ heading, intro, items: z.array(z.object({ year: text(20), text: text(400), image })).max(30) }),
  moments: z.object({ heading, intro, image, items: points }),
} as const;
