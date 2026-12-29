export type FieldItem = Record<string, string>;
export type FieldValue = string | FieldItem[];

export interface PageSection {
  type: string;
  visible: boolean;
  data: Record<string, FieldValue>;
}

export interface PageContent {
  seo: { title: string; description: string };
  sections: PageSection[];
}

export interface SitePage {
  key: string;
  title: string;
  /** Its address on the website. */
  path: string;
  /** Goes up with every change. Sent back when saving, so that nobody's work is overwritten. */
  version: number;
  content: PageContent;
  hasUnpublishedChanges: boolean;
  /** What to check before this page goes on the website for the first time. Null once it is there. */
  checkFirst: string | null;
  updatedAt: string;
  updatedBy: string | null;
  publishedAt: string | null;
  publishedBy: string | null;
}

export interface SitePageRevision {
  id: string;
  note: string | null;
  createdAt: string;
  createdBy: string | null;
}

export interface CacheRefreshStatus {
  /** off: not set up. updating: on its way. delayed: the website isn't answering, so it is being tried again. */
  state: "off" | "live" | "updating" | "delayed";
  pending: number;
  lastError: string | null;
  lastRefreshedAt: string | null;
}
