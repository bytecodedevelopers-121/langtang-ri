import { z } from 'zod';
import { requiredRichText } from '../../../common/dto/rich-text';
import { heading, image, intro, optionalText, text } from './fields';

/** What each section needs before it can be published. */
export const managingDirectorSectionSchemas = {
  hero: z.object({ heading: text(60), intro, image }),
  profile: z.object({ heading, text: requiredRichText(5000), image, imageAlt: optionalText(200) }),
} as const;
