import api from "@/lib/axios";
import { createResourceService } from "@/lib/resource";
import type { ApiResponse } from "@/types/api.types";
import type { Package, PackageDeparture, PackageDetails, PackageFormValues, PackageRoute, PackageWithDetails } from "@/types/package";

export const packageService = {
  ...createResourceService<Package, PackageFormValues, PackageWithDetails>("/packages"),

  updateDetails: (id: string, data: PackageDetails) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/details`, data).then((r) => r.data),

  updateRoute: (id: string, data: PackageRoute) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/route`, data).then((r) => r.data),

  updateDepartures: (id: string, departures: PackageDeparture[]) =>
    api.put<ApiResponse<PackageWithDetails>>(`/packages/${id}/departures`, { departures }).then((r) => r.data),
};
