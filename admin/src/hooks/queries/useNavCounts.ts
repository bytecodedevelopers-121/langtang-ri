import { useQuery } from "@tanstack/react-query";
import { usePermission } from "@/hooks/usePermission";
import { queryKeys } from "@/lib/queryKeys";
import { bookingService } from "@/services/booking.service";
import { contactService } from "@/services/contact.service";

const EVERY_MINUTE = { staleTime: 30_000, refetchInterval: 60_000, refetchOnWindowFocus: true };

export type NavCount = "newBookings" | "unreadMessages";

/** The numbers in the menu: what is waiting for someone to look at it. */
export function useNavCounts(): Record<NavCount, number> {
  const newBookings = { status: "NEW", page: 1, perPage: 1 };
  const bookings = useQuery({
    ...EVERY_MINUTE,
    queryKey: queryKeys.bookings.list(newBookings),
    queryFn: () => bookingService.getAll(newBookings),
    enabled: usePermission("read:booking"),
  });
  const unread = { isRead: false, page: 1, perPage: 1 };
  const messages = useQuery({
    ...EVERY_MINUTE,
    queryKey: queryKeys.contacts.adminList(unread),
    queryFn: () => contactService.getAll(unread),
    enabled: usePermission("read:contact"),
  });
  return { newBookings: bookings.data?.data.meta.total ?? 0, unreadMessages: messages.data?.data.meta.total ?? 0 };
}
