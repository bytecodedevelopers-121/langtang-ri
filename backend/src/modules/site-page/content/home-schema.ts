import { z } from 'zod';
import { requiredRichText } from '../../../common/dto/rich-text';
import { heading, image, intro, link, optionalLink, optionalText, text } from './fields';

/** What each section needs before it can be published. */
export const homeSectionSchemas = {
  hero: z.object({ heading: text(60), image }),
  adventures: z.object({ heading, intro }),
  destinations: z.object({ heading, intro }),
  weather: z.object({ heading }),
  seasons: z.object({ heading, intro, image }),
  benefits: z.object({
    items: z.array(z.object({ icon: z.enum(['ship', 'plane', 'bus']), title: text(60), subtitle: optionalText(60), text: text(240) })).min(1, 'Add at least one').max(6),
  }),
  departures: z.object({ heading }),
  about: z.object({
    heading,
    text: requiredRichText(3000),
    image,
    imageAlt: optionalText(200),
    badgeNumber: optionalText(6),
    badgeLabel: optionalText(40),
    items: z.array(z.object({ icon: z.enum(['shovel', 'person', 'handshake']), title: text(60), text: optionalText(80) })).max(3),
    buttonLabel: text(40),
    buttonLink: link,
  }),
  albums: z.object({ heading, intro }),
  testimonials: z.object({ heading, intro }),
  associations: z.object({
    heading,
    // The footer shows those marked for it, on every page. None at all hides both.
    items: z.array(z.object({ name: text(100), image, link: optionalLink, footer: z.enum(['yes', 'no']) })).max(20),
  }),
  blogs: z.object({ heading, intro, buttonLabel: text(40) }),
  faq: z.object({ heading, intro, items: z.array(z.object({ question: text(200), answer: requiredRichText(1500) })).min(1, 'Add at least one question').max(30) }),
  cta: z.object({ heading, image, buttonLabel: text(40), buttonLink: link, secondButtonLabel: text(40), secondButtonLink: link }),
} as const;
