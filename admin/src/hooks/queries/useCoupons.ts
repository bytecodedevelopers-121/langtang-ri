import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import type { ListParams } from "@/lib/resource";
import { couponService } from "@/services/coupon.service";
import type { CouponValues } from "@/types/coupon";

/** Travellers use them at any time, so the counts are never shown from an old copy. */
export const useCoupons = (params?: ListParams) =>
  useQuery({ queryKey: queryKeys.coupons.list(params), queryFn: () => couponService.getAll(params), placeholderData: keepPreviousData, staleTime: 0, refetchOnWindowFocus: true });

/** Loaded afresh on every visit, but never while the form is open: its version has to be the one that is being changed. */
export const useCoupon = (id: string) =>
  useQuery({ queryKey: queryKeys.coupons.detail(id), queryFn: () => couponService.getById(id), enabled: !!id, staleTime: Infinity, gcTime: 0 });

function useCouponChange<A>(mutationFn: (variables: A) => Promise<unknown>, successMessage: string) {
  const queryClient = useQueryClient();
  return useSafeMutation({ mutationFn, successMessage, onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.coupons.lists }) });
}

export const useCreateCoupon = () => useCouponChange((coupon: CouponValues) => couponService.create(coupon), "Coupon added.");
export const useUpdateCoupon = (id: string) => useCouponChange((coupon: CouponValues) => couponService.update(id, coupon), "Coupon saved.");
export const useDeleteCoupon = () => useCouponChange((id: string) => couponService.remove(id), "Coupon deleted.");
