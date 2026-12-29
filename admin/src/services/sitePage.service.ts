import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type { CacheRefreshStatus, PageContent, SitePage, SitePageRevision } from "@/types/sitePage";

export const sitePageService = {
  get: (key: string) => api.get<ApiResponse<SitePage>>(`/site-pages/${key}/edit`).then((r) => r.data),

  saveDraft: (key: string, version: number, content: PageContent) =>
    api.put<ApiResponse<SitePage>>(`/site-pages/${key}/draft`, { version, content }).then((r) => r.data),

  publish: (key: string, version: number) => api.post<ApiResponse<SitePage>>(`/site-pages/${key}/publish`, { version }).then((r) => r.data),

  discard: (key: string, version: number) => api.post<ApiResponse<SitePage>>(`/site-pages/${key}/discard`, { version }).then((r) => r.data),

  getHistory: (key: string) => api.get<ApiResponse<SitePageRevision[]>>(`/site-pages/${key}/history`).then((r) => r.data),

  restore: (key: string, revisionId: string, version: number) =>
    api.post<ApiResponse<SitePage>>(`/site-pages/${key}/history/${revisionId}/restore`, { version }).then((r) => r.data),

  /** An address that shows the draft to whoever opens it, for a few hours. */
  createPreview: (key: string) => api.post<ApiResponse<{ url: string }>>(`/site-pages/${key}/preview`).then((r) => r.data),
};

export const cacheRefreshService = {
  getStatus: () => api.get<ApiResponse<CacheRefreshStatus>>("/cache-refresh").then((r) => r.data),
  refreshAll: () => api.post<ApiResponse<CacheRefreshStatus>>("/cache-refresh").then((r) => r.data),
};
