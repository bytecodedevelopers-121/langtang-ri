import api from "@/lib/axios";
import type { ListParams } from "@/lib/resource";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";
import type { Booking, BookingChanges, BookingDetails, NewPayment, UpcomingDeparture } from "@/types/booking";

type OneBooking = ApiResponse<BookingDetails>;

export const bookingService = {
  getAll: (params?: ListParams) => api.get<ApiResponse<PaginatedResponse<Booking>>>("/bookings", { params }).then((r) => r.data),
  getUpcomingDepartures: () => api.get<ApiResponse<UpcomingDeparture[]>>("/bookings/departures").then((r) => r.data),
  getById: (id: string) => api.get<OneBooking>(`/bookings/${id}`).then((r) => r.data),
  update: (id: string, changes: BookingChanges) => api.patch<OneBooking>(`/bookings/${id}`, changes).then((r) => r.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/bookings/${id}`).then((r) => r.data),
  recordPayment: (id: string, payment: NewPayment) => api.post<OneBooking>(`/bookings/${id}/payments`, payment).then((r) => r.data),
  removePayment: (id: string, paymentId: string) => api.delete<OneBooking>(`/bookings/${id}/payments/${paymentId}`).then((r) => r.data),
  createInvoice: (id: string, note: string | null) => api.post<OneBooking>(`/bookings/${id}/invoice`, { note }).then((r) => r.data),
  getInvoicePdf: (id: string) => api.get<Blob>(`/bookings/${id}/invoice/pdf`, { responseType: "blob" }).then((r) => r.data),
};
