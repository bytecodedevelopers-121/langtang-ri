import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import type { ListParams } from "@/lib/resource";
import { bookingService } from "@/services/booking.service";
import type { BookingChanges, NewPayment } from "@/types/booking";

// Bookings come in from the website at any time, so they are never shown from an old copy.
const FRESH = { staleTime: 0, refetchOnWindowFocus: true };

export const useBookings = (params?: ListParams) =>
  useQuery({ ...FRESH, queryKey: queryKeys.bookings.list(params), queryFn: () => bookingService.getAll(params), placeholderData: keepPreviousData });

/** How many bookings of this kind still wait for an answer. */
export const useNewBookingCount = (params: ListParams, enabled = true): number | undefined => {
  const all = { ...params, status: "NEW", page: 1, perPage: 1 };
  return useQuery({ ...FRESH, queryKey: queryKeys.bookings.list(all), queryFn: () => bookingService.getAll(all), enabled }).data?.data.meta.total;
};

export const useUpcomingDepartures = () =>
  useQuery({ ...FRESH, queryKey: queryKeys.bookings.departures, queryFn: bookingService.getUpcomingDepartures });

export const useBooking = (id: string) =>
  useQuery({ ...FRESH, queryKey: queryKeys.bookings.detail(id), queryFn: () => bookingService.getById(id), enabled: !!id });

function useBookingChange<A>(mutationFn: (variables: A) => Promise<unknown>, successMessage: string) {
  const queryClient = useQueryClient();
  return useSafeMutation({
    mutationFn,
    successMessage,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      // The places left on a package's dates may have changed.
      void queryClient.invalidateQueries({ queryKey: queryKeys.packages.all });
      // So may the uses of a coupon.
      void queryClient.invalidateQueries({ queryKey: queryKeys.coupons.lists });
    },
  });
}

export const useUpdateBooking = (id: string) => useBookingChange((changes: BookingChanges) => bookingService.update(id, changes), "Booking saved.");
export const useDeleteBooking = (id: string) => useBookingChange(() => bookingService.remove(id), "Booking deleted.");
export const useRecordPayment = (id: string) => useBookingChange((payment: NewPayment) => bookingService.recordPayment(id, payment), "Payment recorded.");
export const useRemovePayment = (id: string) => useBookingChange((paymentId: string) => bookingService.removePayment(id, paymentId), "Payment removed.");
export const useCreateInvoice = (id: string) => useBookingChange((note: string | null) => bookingService.createInvoice(id, note), "Invoice created.");
