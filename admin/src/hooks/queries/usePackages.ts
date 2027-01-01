import { useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import { createResourceHooks } from "@/lib/resource";
import { packageService } from "@/services/package.service";
import type { GroupPrice, PackageExtra, PackageDeparture, PackageDetails, PackageRoute, PackageSeo, PackageWeather, TripMap } from "@/types/package";

export const packageHooks = createResourceHooks("packages", "Package", packageService);

export const useDuplicatePackage = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Package duplicated.",
    mutationFn: (name: string) => packageService.duplicate(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

/** `name` is the tab being saved. */
export const useUpdatePackageDetails = (id: string, name: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: `${name} saved.`,
    mutationFn: (data: Partial<PackageDetails>) => packageService.updateDetails(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

export const useUpdatePackageSeo = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "SEO saved.",
    mutationFn: (data: PackageSeo) => packageService.updateSeo(id, data),
    // A new address adds a redirect from the old one.
    onSuccess: () => Promise.all([queryKeys.packages.all, queryKeys.redirects.all].map((queryKey) => qc.invalidateQueries({ queryKey }))),
  });
};

export const useUpdatePackageWeather = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Weather saved.",
    mutationFn: (weather: PackageWeather | null) => packageService.updateWeather(id, weather),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

export const useUpdatePackageRoute = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Route map saved.",
    mutationFn: (data: PackageRoute) => packageService.updateRoute(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

export const useUpdatePackageDepartures = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Departures saved.",
    mutationFn: (data: { departures: PackageDeparture[]; departuresIntro: string }) => packageService.updateDepartures(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

export const useUpdatePackageGroupPrices = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Group prices saved.",
    mutationFn: (groupPrices: GroupPrice[]) => packageService.updateGroupPrices(id, groupPrices),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

export const useUpdatePackageExtras = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Paid add-ons saved.",
    mutationFn: (extras: PackageExtra[]) => packageService.updateExtras(id, extras),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};

export const useUpdatePackageTripMaps = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Trip maps saved.",
    mutationFn: (tripMaps: TripMap[]) => packageService.updateTripMaps(id, tripMaps),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};
