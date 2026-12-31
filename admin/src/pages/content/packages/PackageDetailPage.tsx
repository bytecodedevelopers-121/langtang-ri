import { Fragment, useCallback, useState } from "react";
import { Backpack, BookOpen, CalendarCheck, CalendarDays, CircleHelp, FileText, Info, ListChecks, ListPlus, Map as MapIcon, PlaneTakeoff, Route, Search, Settings2, Users } from "lucide-react";
import { useSearchParams, useParams } from "react-router-dom";
import { BookingList } from "@/components/booking/BookingList";
import { PageCard } from "@/components/layout/PageCard";
import { TabPanel } from "@/components/layout/TabPanel";
import { Tabs } from "@/components/layout/Tabs";
import { DuplicatePackage } from "@/components/package/DuplicatePackage";
import { PackageAddOnsForm } from "@/components/package/PackageAddOnsForm";
import { PackageChecklist } from "@/components/package/PackageChecklist";
import { PackageDeparturesForm } from "@/components/package/PackageDeparturesForm";
import { PackageFaqsForm } from "@/components/package/PackageFaqsForm";
import { PackageForm } from "@/components/package/PackageForm";
import { PackageGroupPricesForm } from "@/components/package/PackageGroupPricesForm";
import { PackageIncludedForm } from "@/components/package/PackageIncludedForm";
import { PackageInformationForm } from "@/components/package/PackageInformationForm";
import { PackageItineraryForm } from "@/components/package/PackageItineraryForm";
import { PackageKnowBeforeForm } from "@/components/package/PackageKnowBeforeForm";
import { PackageOverviewForm } from "@/components/package/PackageOverviewForm";
import { PackagePackingForm } from "@/components/package/PackagePackingForm";
import { PackageRouteForm } from "@/components/package/PackageRouteForm";
import { PackageSeoForm } from "@/components/package/PackageSeoForm";
import { PackageTripMapsForm } from "@/components/package/PackageTripMapsForm";
import { PublishPackage } from "@/components/package/PublishPackage";
import { RecordScreen } from "@/components/resource/RecordScreen";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { packageHooks, useUpdatePackageDepartures, useUpdatePackageDetails, useUpdatePackageGroupPrices, useUpdatePackageRoute, useUpdatePackageSeo, useUpdatePackageTripMaps } from "@/hooks/queries/usePackages";
import { useNewBookingCount } from "@/hooks/queries/useBookings";
import { usePermission } from "@/hooks/usePermission";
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
  { value: "bookings", label: "Bookings", icon: CalendarCheck },
  { value: "info", label: "Useful info", icon: Info },
  { value: "know", label: "Know before you go", icon: BookOpen },
  { value: "packing", label: "Packing list", icon: Backpack },
  { value: "faqs", label: "FAQs", icon: CircleHelp },
  { value: "addons", label: "Add-on trips", icon: ListPlus },
  { value: "seo", label: "SEO", icon: Search },
];

export default function PackageDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const canSeeBookings = usePermission("read:booking");
  const tabs = TABS.filter(({ value }) => value !== "bookings" || canSeeBookings);
  const newBookings = useNewBookingCount({ packageId: id }, canSeeBookings);
  const tab = tabs.find(({ value }) => value === searchParams.get("tab"))?.value ?? "basics";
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
  const updateKnowBefore = useUpdatePackageDetails(id, "Know before you go");
  const updatePacking = useUpdatePackageDetails(id, "Packing list");
  const updateAddOns = useUpdatePackageDetails(id, "Add-on trips");
  const updateFaqs = useUpdatePackageDetails(id, "FAQs");
  const updateRoute = useUpdatePackageRoute(id);
  const updateTripMaps = useUpdatePackageTripMaps(id);
  const updateGroupPrices = useUpdatePackageGroupPrices(id);
  const updateSeo = useUpdatePackageSeo(id);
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
          <Tabs tabs={tabs.map((item) => ({ ...item, hasUnsavedChanges: unsaved.includes(item.value), ...(item.value === "bookings" && { newCount: newBookings }) }))} value={tab} onChange={openTab} />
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
              <PackageDeparturesForm durationDays={item.durationDays} groupPrices={item.groupPrices} defaultValues={item.departures} intro={item.details?.departuresIntro ?? ""} packagePrice={item.price} onSubmit={save(updateDepartures.mutateAsync)} />
            </TabPanel>
            {/* No form, so nothing to keep while it is closed. */}
            {tab === "bookings" && <BookingList trip={item} />}
            <TabPanel name="info" isOpen={tab === "info"} onUnsavedChange={markUnsaved}>
              <PackageInformationForm defaultValues={item.details} onSubmit={save(updateInformation.mutateAsync)} />
            </TabPanel>
            <TabPanel name="know" isOpen={tab === "know"} onUnsavedChange={markUnsaved}>
              <PackageKnowBeforeForm defaultValues={item.details} onSubmit={save(updateKnowBefore.mutateAsync)} />
            </TabPanel>
            <TabPanel name="packing" isOpen={tab === "packing"} onUnsavedChange={markUnsaved}>
              <PackagePackingForm defaultValues={item.details} onSubmit={save(updatePacking.mutateAsync)} />
            </TabPanel>
            <TabPanel name="faqs" isOpen={tab === "faqs"} onUnsavedChange={markUnsaved}>
              <PackageFaqsForm defaultValues={item.details} onSubmit={save(updateFaqs.mutateAsync)} />
            </TabPanel>
            <TabPanel name="addons" isOpen={tab === "addons"} onUnsavedChange={markUnsaved}>
              <PackageAddOnsForm packageId={item.id} defaultValues={item.details} onSubmit={save(updateAddOns.mutateAsync)} />
            </TabPanel>
            <TabPanel name="seo" isOpen={tab === "seo"} onUnsavedChange={markUnsaved}>
              <PackageSeoForm item={item} onSubmit={save(updateSeo.mutateAsync)} />
            </TabPanel>
          </PageCard>
        </Fragment>
      )}
    </RecordScreen>
  );
}
