import type { z } from 'zod';
import type { PageContent, PageSection } from '../types/page-content.types';
import { aboutContent } from './about-content';
import { aboutSectionSchemas } from './about-schema';
import { seo } from './fields';
import { homeContent } from './home-content';
import { homeSectionSchemas } from './home-schema';
import { managingDirectorContent } from './managing-director-content';
import { managingDirectorSectionSchemas } from './managing-director-schema';
import { permitsContent } from './permits-content';
import { permitsSectionSchemas } from './permits-schema';
import { vehiclesContent } from './vehicles-content';
import { vehiclesSectionSchemas } from './vehicles-schema';

export type { PageContent, PageSection };

export interface PageDefinition {
  title: string;
  /** Its address on the website. */
  path: string;
  defaults: PageContent;
  sections: Record<string, z.ZodType>;
  /** These stay in place and can't be hidden. */
  first: string;
  last?: string;
  /** Set when the text it starts with isn't approved: what to check first. The live site has no such page until it is published. */
  checkFirst?: string;
}

/** The pages that can be edited section by section. Add a page here, on the website and in the admin's `pageForms`. */
export const PAGES: Record<string, PageDefinition> = {
  home: { title: 'Home page', path: '/', defaults: homeContent, sections: homeSectionSchemas, first: 'hero', last: 'cta' },
  about: { title: 'About us', path: '/about', defaults: aboutContent, sections: aboutSectionSchemas, first: 'hero' },
  'managing-director': {
    title: 'Managing director',
    path: '/managing-director',
    defaults: managingDirectorContent,
    sections: managingDirectorSectionSchemas,
    first: 'hero',
    last: 'profile',
  },
  'permits-and-costs': {
    title: 'Permits & costs',
    path: '/permits-and-costs',
    defaults: permitsContent,
    sections: permitsSectionSchemas,
    first: 'hero',
    checkFirst: 'Travellers plan their budget with these fees. Check every one before you publish, and again each season.',
  },
  'exclusive-vehicles': {
    title: 'Exclusive vehicles',
    path: '/exclusive-vehicles',
    defaults: vehiclesContent,
    sections: vehiclesSectionSchemas,
    first: 'hero',
    last: 'fleet',
    checkFirst: 'Replace the stock photos with photos of your own vehicles, and delete the vehicles you don’t offer.',
  },
};

/** The website's cache tag for a page. Matches frontend/src/features/site-pages/api/get-page-content.ts. */
export const pageTag = (key: string) => `site-page:${key}`;

/** Keeps only the fields the section has today, each still of the right kind. */
function fields(defaults: PageSection['data'], data: PageSection['data']): PageSection['data'] {
  return Object.fromEntries(
    Object.entries(defaults).map(([name, value]) => {
      const saved = data[name];
      return [name, saved !== undefined && Array.isArray(saved) === Array.isArray(value) ? saved : value];
    }),
  );
}

/**
 * Brings saved content in line with the current code: sections that no longer exist are dropped, new ones are added
 * with their own text, and the fixed ones are put back in place.
 */
export function normalise(page: PageDefinition, content: PageContent): PageContent {
  const defaults = new Map(page.defaults.sections.map((section) => [section.type, section]));
  const saved = content.sections.filter(({ type }) => defaults.has(type));
  const missing = page.defaults.sections.filter(({ type }) => !saved.some((section) => section.type === type));
  const all = [...saved, ...missing].map(({ type, visible, data }) => ({
    type,
    visible: visible || type === page.first || type === page.last,
    data: fields(defaults.get(type)!.data, data),
  }));
  const rank = ({ type }: PageSection) => (type === page.first ? 0 : type === page.last ? 2 : 1);
  return { seo: { ...page.defaults.seo, ...content.seo }, sections: all.sort((a, b) => rank(a) - rank(b)) };
}

export interface ContentProblem {
  /** The section's type, or "seo". */
  section: string;
  /** e.g. "items.0.question" */
  field: string;
  message: string;
}

/** What still has to be filled in before publishing. Hidden sections may be unfinished. */
export function findProblems(page: PageDefinition, content: PageContent): ContentProblem[] {
  const check = (section: string, schema: z.ZodType, data: unknown): ContentProblem[] => {
    const result = schema.safeParse(data);
    return result.success ? [] : result.error.issues.map(({ path, message }) => ({ section, field: path.join('.'), message }));
  };
  return [
    ...check('seo', seo, content.seo),
    ...content.sections.filter(({ visible }) => visible).flatMap(({ type, data }) => check(type, page.sections[type]!, data)),
  ];
}
