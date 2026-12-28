"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { filterKeys, filterPackages, type FilterKey, type FilterOption, type PackageFilters } from "@/features/packages/lib/filter-packages";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { PackageFilterBar } from "./PackageFilterBar";
import { PackageGrid } from "./PackageGrid";

interface PackageListingProps {
  packages: TravelPackage[];
  destinations?: FilterOption[];
  activities: FilterOption[];
}

const noFilters: PackageFilters = { destination: "", price: "", duration: "", activity: "" };

/**
 * All the packages, with filters kept in the page address so a filtered list can be shared or bookmarked.
 * The built page is the same for everyone and holds the unfiltered list; the browser then applies the address.
 */
export function PackageListing(props: PackageListingProps) {
  return (
    <section className="py-12">
      <Container>
        <h2 className="sr-only">Packages</h2>
        <Suspense fallback={<FilteredPackages {...props} filters={noFilters} />}>
          <PackagesFromAddress {...props} />
        </Suspense>
      </Container>
    </section>
  );
}

function PackagesFromAddress(props: PackageListingProps) {
  const params = useSearchParams();
  const pathname = usePathname();
  const filters = Object.fromEntries(filterKeys.map((key) => [key, params.get(key) ?? ""])) as PackageFilters;

  const onFilter = (changes: Partial<PackageFilters>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  return <FilteredPackages {...props} filters={filters} onFilter={onFilter} />;
}

interface FilteredPackagesProps extends PackageListingProps {
  filters: PackageFilters;
  /** Left out until the browser has read the address: a choice made before then would be lost. */
  onFilter?: (changes: Partial<PackageFilters>) => void;
}

function FilteredPackages({ packages, destinations, activities, filters, onFilter }: FilteredPackagesProps) {
  // Without the destination dropdown, a destination in the address would filter with no way to see or undo it.
  const applied = destinations ? filters : { ...filters, destination: "" };
  const visible = filterPackages(packages, applied);

  return (
    <>
      <PackageFilterBar
        filters={applied}
        destinations={destinations}
        activities={activities}
        count={visible.length}
        disabled={!onFilter}
        onChange={(key: FilterKey, value) => onFilter?.({ [key]: value })}
        onClear={() => onFilter?.(noFilters)}
      />
      {visible.length > 0 ? (
        <PackageGrid key={JSON.stringify(applied)} packages={visible} />
      ) : (
        <p className="py-20 text-center text-lg text-body">
          {packages.length > 0 ? "No packages match these filters. Try changing or clearing them." : "Our packages will be published here soon."}
        </p>
      )}
    </>
  );
}
