import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import { pageSeoService } from "@/services/pageSeo.service";

export const usePageSeo = () => useQuery({ queryKey: queryKeys.pageSeo, queryFn: pageSeoService.getAll, staleTime: 0 });

export const usePublicDestinations = () => useQuery({ queryKey: ["destinations", "public"], queryFn: pageSeoService.getDestinations });

export function useSavePageSeo() {
  const queryClient = useQueryClient();
  return useSafeMutation({
    mutationFn: pageSeoService.save,
    successMessage: "SEO saved.",
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.pageSeo, saved),
  });
}
