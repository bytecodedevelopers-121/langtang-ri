import { useQueryClient } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import { queryKeys } from "@/lib/queryKeys";
import { createResourceHooks } from "@/lib/resource";
import { packageService } from "@/services/package.service";
import type { PackageDeparture, PackageDetails, PackageRoute } from "@/types/package";

export const packageHooks = createResourceHooks("packages", "Package", packageService);

export const useUpdatePackageDetails = (id: string) => {
  const qc = useQueryClient();
  return useSafeMutation({
    successMessage: "Trip details saved.",
    mutationFn: (data: PackageDetails) => packageService.updateDetails(id, data),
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
    successMessage: "Dates saved.",
    mutationFn: (departures: PackageDeparture[]) => packageService.updateDepartures(id, departures),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.packages.all }),
  });
};
