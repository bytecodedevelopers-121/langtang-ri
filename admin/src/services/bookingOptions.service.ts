import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type { BookingOptions, BookingOptionsChanges } from "@/types/bookingOptions";

export const bookingOptionsService = {
  get: () => api.get<ApiResponse<BookingOptions>>("/booking-options/edit").then((r) => r.data),
  save: (options: BookingOptionsChanges & { version: number }) => api.put<ApiResponse<BookingOptions>>("/booking-options", options).then((r) => r.data),
};
