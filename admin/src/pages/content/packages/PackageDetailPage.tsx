import { useSearchParams, useParams } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { Tabs } from "@/components/layout/Tabs";
import { PackageDeparturesForm } from "@/components/package/PackageDeparturesForm";
import { PackageDetailsForm } from "@/components/package/PackageDetailsForm";
import { PackageForm } from "@/components/package/PackageForm";
import { PackageRouteForm } from "@/components/package/PackageRouteForm";
import { RecordScreen } from "@/components/resource/RecordScreen";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { packageHooks, useUpdatePackageDepartures, useUpdatePackageDetails, useUpdatePackageRoute } from "@/hooks/queries/usePackages";
import { useSave } from "@/hooks/useSave";

const TABS = [
  { value: "basics", label: "Basics" },
  { value: "details", label: "Trip details" },
  { value: "route", label: "Route map" },
  { value: "dates", label: "Dates" },
];

export default function PackageDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.find(({ value }) => value === searchParams.get("tab"))?.value ?? "basics";
  const { save, error, clearError } = useSave();

  const query = packageHooks.useOne(id);
  const updatePackage = packageHooks.useUpdate(id);
  const updateDetails = useUpdatePackageDetails(id);
  const updateRoute = useUpdatePackageRoute(id);
  const updateDepartures = useUpdatePackageDepartures(id);

  return (
    <RecordScreen
      query={query}
      one="package"
      listPath={PATHS.PACKAGES}
      title={({ name }) => name}
      websiteUrl={({ isActive, slug }) => (isActive ? WEBSITE.package(slug) : undefined)}
      error={error}
      onErrorClose={clearError}
    >
      {(item) => (
        <>
          <Tabs tabs={TABS} value={tab} onChange={(value) => setSearchParams({ tab: value }, { replace: true })} />
          {/* All four stay on the page, so switching tabs keeps what hasn't been saved yet. */}
          <PageCard>
            <div hidden={tab !== "basics"}>
              <PackageForm defaultValues={item} onSubmit={save(updatePackage.mutateAsync)} submitLabel="Save Changes" />
            </div>
            <div hidden={tab !== "details"}>
              <PackageDetailsForm defaultValues={item.details} onSubmit={save(updateDetails.mutateAsync)} />
            </div>
            <div hidden={tab !== "route"}>
              <PackageRouteForm defaultValues={item.route} onSubmit={save(updateRoute.mutateAsync)} />
            </div>
            <div hidden={tab !== "dates"}>
              <PackageDeparturesForm defaultValues={item.departures} packagePrice={item.price} onSubmit={save(updateDepartures.mutateAsync)} />
            </div>
          </PageCard>
        </>
      )}
    </RecordScreen>
  );
}
