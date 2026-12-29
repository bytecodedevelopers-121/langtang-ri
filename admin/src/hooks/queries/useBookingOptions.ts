import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import { bookingOptionsService } from "@/services/bookingOptions.service";

/** Loaded afresh on every visit, but never while the form is open: that would replace what is being typed. */
export const useBookingOptions = () =>
  useQuery({ queryKey: queryKeys.bookingOptions, queryFn: bookingOptionsService.get, staleTime: Infinity, gcTime: 0 });

export function useSaveBookingOptions() {
  const queryClient = useQueryClient();
  return useSafeMutation({
    mutationFn: bookingOptionsService.save,
    successMessage: "Booking options saved.",
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.bookingOptions, saved),
  });
}
