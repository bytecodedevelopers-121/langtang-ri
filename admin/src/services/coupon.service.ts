import api from "@/lib/axios";
import type { ListParams } from "@/lib/resource";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";
import type { Coupon, CouponValues } from "@/types/coupon";

type OneCoupon = ApiResponse<Coupon>;

export const couponService = {
  getAll: (params?: ListParams) => api.get<ApiResponse<PaginatedResponse<Coupon>>>("/coupons", { params }).then((r) => r.data),
  getById: (id: string) => api.get<OneCoupon>(`/coupons/${id}`).then((r) => r.data),
  create: (coupon: CouponValues) => api.post<OneCoupon>("/coupons", coupon).then((r) => r.data),
  update: (id: string, coupon: CouponValues) => api.put<OneCoupon>(`/coupons/${id}`, coupon).then((r) => r.data),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/coupons/${id}`).then((r) => r.data),
};
