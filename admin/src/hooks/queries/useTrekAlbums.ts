import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import { trekAlbumService, type TrekAlbumListParams } from "@/services/trekAlbum.service";
import type { TrekAlbumStatus } from "@/types/trekAlbum";

export const useTrekAlbums = (params?: TrekAlbumListParams) =>
  useQuery({
    queryKey: queryKeys.trekAlbums.list(params),
    queryFn: () => trekAlbumService.getAll(params),
    // Albums come in from the website at any time.
    staleTime: 0,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  });

export const useTrekAlbum = (id: string) =>
  useQuery({ queryKey: queryKeys.trekAlbums.detail(id), queryFn: () => trekAlbumService.getById(id), enabled: !!id });

export const useSetTrekAlbumStatus = () => {
  const qc = useQueryClient();
  return useSafeMutation({
    mutationFn: ({ id, status }: { id: string; status: Exclude<TrekAlbumStatus, "NEW"> }) => trekAlbumService.setStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trekAlbums.all }),
  });
};

export const useDeleteTrekAlbumPhoto = () => {
  const qc = useQueryClient();
  return useSafeMutation({
    mutationFn: ({ id, photoId }: { id: string; photoId: string }) => trekAlbumService.removePhoto(id, photoId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.trekAlbums.all }),
  });
};

export const useDeleteTrekAlbum = () => {
  const qc = useQueryClient();
  return useSafeMutation({
    mutationFn: (id: string) => trekAlbumService.remove(id),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: queryKeys.trekAlbums.detail(id) });
      return qc.invalidateQueries({ queryKey: queryKeys.trekAlbums.all });
    },
  });
};
