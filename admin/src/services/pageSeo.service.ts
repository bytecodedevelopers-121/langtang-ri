import api from "@/lib/axios";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";

/** What was saved for one page of the website. Null means the website's own text. */
export interface PageSeo {
  path: string;
  metaTitle: string | null;
  metaDescription: string | null;
}

export const pageSeoService = {
  getAll: () => api.get<ApiResponse<PageSeo[]>>("/page-seo").then((r) => r.data),
  /** The ones on the website. Anyone may see these, so it needs no permission for destinations. */
  getDestinations: () => api.get<ApiResponse<PaginatedResponse<{ slug: string; name: string }>>>("/destinations", { params: { perPage: 100 } }).then((r) => r.data),
  save: (page: PageSeo) => api.put<ApiResponse<PageSeo[]>>("/page-seo", page).then((r) => r.data),
};
