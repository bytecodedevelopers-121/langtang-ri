import { z } from 'zod';
import { requiredRichText } from '../../../common/dto/rich-text';
import { image, intro, labelledLines, optionalText, text } from './fields';

/** Visitors take these for the company's own vehicles, so the design's stock photos can't go live. */
const ownPhoto = image.refine((src) => !src.startsWith('/images/'), 'This is a stock photo. Please choose a photo of your own vehicle');
const morePhotos = z.union([z.literal(''), ownPhoto], 'This is a stock photo. Choose one of your own vehicle, or remove it');

/** What each section needs before it can be published. */
export const vehiclesSectionSchemas = {
  hero: z.object({ heading: text(60), intro, image }),
  fleet: z.object({
    items: z
      .array(
        z.object({
          title: text(80),
          description: requiredRichText(1000),
          image: ownPhoto,
          image2: morePhotos,
          image3: morePhotos,
          image4: morePhotos,
          featuresHeading: text(80),
          features: labelledLines(12),
          closing: optionalText(600),
        }),
      )
      .min(1, 'Add at least one vehicle')
      .max(12),
  }),
} as const;
