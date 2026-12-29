export type FieldValue = string | Record<string, string>[];

export interface PageSection {
  type: string;
  visible: boolean;
  data: Record<string, FieldValue>;
}

/** What the API stores for a page that staff edit section by section. */
export interface PageContent {
  seo: { title: string; description: string };
  sections: PageSection[];
}
