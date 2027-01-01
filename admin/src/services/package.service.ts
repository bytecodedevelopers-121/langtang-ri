import api from "@/lib/axios";
import { createResourceService } from "@/lib/resource";
import type { ApiResponse } from "@/types/api.types";
import type { GroupPrice, Package, PackageDeparture, PackageDetails, PackageExtra, PackageFormValues, PackageRoute, PackageSeo, PackageWeather, PackageWithDetails, TripMap } from "@/types/package";

export const packageService = {
  ...createResourceService<Package, PackageFormValues, PackageWithDetails>("/packages"),

  duplicate: (id: string, name: string) => api.post<ApiResponse<Package>>(`/packages/${id}/duplicate`, { name }).then((r) => r.data),

  updateSeo: (id: string, data: PackageSeo) => api.patch<ApiResponse<Package>>(`/packages/${id}`, data).then((r) => r.data),

  updateWeather: (id: string, weather: PackageWeather | null) => api.patch<ApiResponse<Package>>(`/packages/${id}`, { weather }).then((r) => r.data),

  updateDetails: (id: string, data: Partial<PackageDetails>) =>
    api.patch<ApiResponse<PackageWithDetails>>(`/packages/${id}/details`, data).then((r) => r.data),

  updateRoute: (id: string, data: PackageRoute) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/route`, data).then((r) => r.data),

  updateDepartures: (id: string, data: { departures: PackageDeparture[]; departuresIntro: string }) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/departures`, data).then((r) => r.data),

  updateGroupPrices: (id: string, groupPrices: GroupPrice[]) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/group-prices`, { groupPrices }).then((r) => r.data),

  updateExtras: (id: string, extras: PackageExtra[]) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/extras`, { extras }).then((r) => r.data),

  updateTripMaps: (id: string, tripMaps: TripMap[]) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/trip-maps`, { tripMaps }).then((r) => r.data),
};
