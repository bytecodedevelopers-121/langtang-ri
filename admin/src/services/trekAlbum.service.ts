import api from "@/lib/axios";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";
import type { TrekAlbum, TrekAlbumStatus } from "@/types/trekAlbum";

export interface TrekAlbumListParams {
  page?: number;
  perPage?: number;
  search?: string;
  status?: string;
}

export const trekAlbumService = {
  getAll: (params?: TrekAlbumListParams) =>
    api.get<ApiResponse<PaginatedResponse<TrekAlbum>>>("/trek-albums/admin/all", { params }).then((r) => r.data),

  getById: (id: string) => api.get<ApiResponse<TrekAlbum>>(`/trek-albums/admin/${id}`).then((r) => r.data),

  setStatus: (id: string, status: Exclude<TrekAlbumStatus, "NEW">) =>
    api.patch<ApiResponse<TrekAlbum>>(`/trek-albums/${id}`, { status }).then((r) => r.data),

  removePhoto: (id: string, photoId: string) => api.delete<ApiResponse<null>>(`/trek-albums/${id}/photos/${photoId}`).then((r) => r.data),

  remove: (id: string) => api.delete<ApiResponse<null>>(`/trek-albums/${id}`).then((r) => r.data),
};
