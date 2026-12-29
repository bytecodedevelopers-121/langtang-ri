import { Fragment, useCallback, useState } from "react";
import { CalendarDays, FileText, Info, ListChecks, Map as MapIcon, PlaneTakeoff, Route, Settings2, Users } from "lucide-react";
import { useSearchParams, useParams } from "react-router-dom";
import { PageCard } from "@/components/layout/PageCard";
import { TabPanel } from "@/components/layout/TabPanel";
import { Tabs } from "@/components/layout/Tabs";
import { DuplicatePackage } from "@/components/package/DuplicatePackage";
import { PackageChecklist } from "@/components/package/PackageChecklist";
import { PackageDeparturesForm } from "@/components/package/PackageDeparturesForm";
import { PackageForm } from "@/components/package/PackageForm";
import { PackageGroupPricesForm } from "@/components/package/PackageGroupPricesForm";
import { PackageIncludedForm } from "@/components/package/PackageIncludedForm";
import { PackageInformationForm } from "@/components/package/PackageInformationForm";
import { PackageItineraryForm } from "@/components/package/PackageItineraryForm";
import { PackageOverviewForm } from "@/components/package/PackageOverviewForm";
import { PackageRouteForm } from "@/components/package/PackageRouteForm";
import { PackageTripMapsForm } from "@/components/package/PackageTripMapsForm";
import { PublishPackage } from "@/components/package/PublishPackage";
import { RecordScreen } from "@/components/resource/RecordScreen";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { packageHooks, useUpdatePackageDepartures, useUpdatePackageDetails, useUpdatePackageGroupPrices, useUpdatePackageRoute, useUpdatePackageTripMaps } from "@/hooks/queries/usePackages";
import { useSave } from "@/hooks/useSave";
import { timeAgo } from "@/lib/formatDate";

const TABS = [
  { value: "basics", label: "Basics", icon: Settings2 },
  { value: "overview", label: "Overview", icon: FileText },
  { value: "itinerary", label: "Itinerary", icon: CalendarDays },
  { value: "included", label: "What’s included", icon: ListChecks },
  { value: "route", label: "Route map", icon: Route },
  { value: "maps", label: "Trip maps", icon: MapIcon },
  { value: "prices", label: "Group price", icon: Users },
  { value: "departures", label: "Departures", icon: PlaneTakeoff },
  { value: "info", label: "Useful info", icon: Info },
];

export default function PackageDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.find(({ value }) => value === searchParams.get("tab"))?.value ?? "basics";
  const openTab = (value: string) => setSearchParams({ tab: value }, { replace: true });
  const { save, error, clearError } = useSave();
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const markUnsaved = useCallback((name: string, isUnsaved: boolean) => setUnsaved((names) => (names.includes(name) === isUnsaved ? names : isUnsaved ? [...names, name] : names.filter((other) => other !== name))), []);

  const query = packageHooks.useOne(id);
  const updatePackage = packageHooks.useUpdate(id);
  const updateOverview = useUpdatePackageDetails(id, "Overview");
  const updateItinerary = useUpdatePackageDetails(id, "Itinerary");
  const updateIncluded = useUpdatePackageDetails(id, "What’s included");
  const updateInformation = useUpdatePackageDetails(id, "Useful info");
  const updateRoute = useUpdatePackageRoute(id);
  const updateTripMaps = useUpdatePackageTripMaps(id);
  const updateGroupPrices = useUpdatePackageGroupPrices(id);
  const updateDepartures = useUpdatePackageDepartures(id);

  return (
    <RecordScreen
      query={query}
      one="package"
      listPath={PATHS.PACKAGES}
      title={({ name }) => name}
      websiteUrl={({ isActive, slug }) => (isActive ? WEBSITE.package(slug) : undefined)}
      listName="Packages"
      badge={({ isActive }) => <Badge label={isActive ? "Published" : "Draft"} variant={isActive ? "green" : "gray"} />}
      note={({ updatedAt, destination, activity, durationDays }) =>
        [destination.name, activity.name, `${durationDays} ${durationDays === 1 ? "day" : "days"}`, updatedAt && `Last saved ${timeAgo(updatedAt)}`].filter(Boolean).join(" · ")
      }
      actions={(item) => (
        <Fragment key={item.id}>
          <DuplicatePackage item={item} hasUnsavedChanges={unsaved.length > 0} />
          <PublishPackage item={item} hasUnsavedChanges={unsaved.length > 0} />
        </Fragment>
      )}
      error={error}
      onErrorClose={clearError}
    >
      {(item) => (
        // Keyed, so that nothing typed for one package ends up in the next.
        <Fragment key={item.id}>
          <PackageChecklist item={item} onOpen={openTab} />
          <Tabs tabs={TABS.map((item) => ({ ...item, hasUnsavedChanges: unsaved.includes(item.value) }))} value={tab} onChange={openTab} />
          <PageCard>
            <TabPanel name="basics" isOpen={tab === "basics"} onUnsavedChange={markUnsaved}>
              <PackageForm defaultValues={item} onSubmit={save(updatePackage.mutateAsync)} submitLabel="Save Changes" />
            </TabPanel>
            <TabPanel name="overview" isOpen={tab === "overview"} onUnsavedChange={markUnsaved}>
              <PackageOverviewForm defaultValues={item.details} onSubmit={save(updateOverview.mutateAsync)} />
            </TabPanel>
            <TabPanel name="itinerary" isOpen={tab === "itinerary"} onUnsavedChange={markUnsaved}>
              <PackageItineraryForm defaultValues={item.details} route={item.route} durationDays={item.durationDays} onOpenRoute={() => openTab("route")} onSubmit={save(updateItinerary.mutateAsync)} />
            </TabPanel>
            <TabPanel name="included" isOpen={tab === "included"} onUnsavedChange={markUnsaved}>
              <PackageIncludedForm defaultValues={item.details} onSubmit={save(updateIncluded.mutateAsync)} />
            </TabPanel>
            <TabPanel name="route" isOpen={tab === "route"} onUnsavedChange={markUnsaved}>
              <PackageRouteForm defaultValues={item.route} onSubmit={save(updateRoute.mutateAsync)} />
            </TabPanel>
            <TabPanel name="maps" isOpen={tab === "maps"} onUnsavedChange={markUnsaved}>
              <PackageTripMapsForm defaultValues={item.tripMaps} onSubmit={save(updateTripMaps.mutateAsync)} />
            </TabPanel>
            <TabPanel name="prices" isOpen={tab === "prices"} onUnsavedChange={markUnsaved}>
              <PackageGroupPricesForm defaultValues={item.groupPrices} packagePrice={item.price} onSubmit={save(updateGroupPrices.mutateAsync)} />
            </TabPanel>
            <TabPanel name="departures" isOpen={tab === "departures"} onUnsavedChange={markUnsaved}>
              <PackageDeparturesForm packageId={item.id} durationDays={item.durationDays} groupPrices={item.groupPrices} defaultValues={item.departures} intro={item.details?.departuresIntro ?? ""} packagePrice={item.price} onSubmit={save(updateDepartures.mutateAsync)} />
            </TabPanel>
            <TabPanel name="info" isOpen={tab === "info"} onUnsavedChange={markUnsaved}>
              <PackageInformationForm defaultValues={item.details} onSubmit={save(updateInformation.mutateAsync)} />
            </TabPanel>
          </PageCard>
        </Fragment>
      )}
    </RecordScreen>
  );
}
