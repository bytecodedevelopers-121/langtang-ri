import { Fragment, useCallback, useState } from "react";
import { Backpack, BadgeDollarSign, BookOpen, CalendarCheck, CalendarDays, CircleHelp, CloudSun, FileText, Info, ListChecks, ListPlus, Map as MapIcon, PlaneTakeoff, Route, Search, Settings2, Users, type LucideIcon } from "lucide-react";
import { useSearchParams, useParams } from "react-router-dom";
import { BookingList } from "@/components/booking/BookingList";
import { PageCard } from "@/components/layout/PageCard";
import { SubTabs } from "@/components/layout/SubTabs";
import { TabPanel } from "@/components/layout/TabPanel";
import { Tabs } from "@/components/layout/Tabs";
import { DuplicatePackage } from "@/components/package/DuplicatePackage";
import { PackageAddOnsForm } from "@/components/package/PackageAddOnsForm";
import { PackageChecklist } from "@/components/package/PackageChecklist";
import { PackageDeparturesForm } from "@/components/package/PackageDeparturesForm";
import { PackageExtrasForm } from "@/components/package/PackageExtrasForm";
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
import { PackageWeatherForm } from "@/components/package/PackageWeatherForm";
import { PublishPackage } from "@/components/package/PublishPackage";
import { RecordScreen } from "@/components/resource/RecordScreen";
import { Badge } from "@/components/ui/Badge";
import { PATHS } from "@/constants/PATHS";
import { WEBSITE } from "@/constants/WEBSITE";
import { packageHooks, useUpdatePackageDepartures, useUpdatePackageDetails, useUpdatePackageExtras, useUpdatePackageGroupPrices, useUpdatePackageRoute, useUpdatePackageSeo, useUpdatePackageTripMaps, useUpdatePackageWeather } from "@/hooks/queries/usePackages";
import { useNewBookingCount } from "@/hooks/queries/useBookings";
import { usePermission } from "@/hooks/usePermission";
import { useSave } from "@/hooks/useSave";
import { timeAgo } from "@/lib/formatDate";

interface Tab {
  /** In the page's address. With parts, the address has the open part's instead. */
  value: string;
  label: string;
  icon: LucideIcon;
  /** Each has its own form and save button. */
  parts?: { value: string; label: string; icon: LucideIcon }[];
}

const TABS: Tab[] = [
  { value: "basics", label: "Basics", icon: Settings2 },
  { value: "overview", label: "Overview", icon: FileText },
  { value: "itinerary", label: "Itinerary", icon: CalendarDays },
  {
    value: "inclusions",
    label: "Included & add-ons",
    icon: ListChecks,
    parts: [
      { value: "included", label: "What’s included", icon: ListChecks },
      { value: "extras", label: "Paid add-ons", icon: BadgeDollarSign },
      { value: "addons", label: "Add-on trips", icon: ListPlus },
    ],
  },
  {
    value: "places",
    label: "Maps & weather",
    icon: MapIcon,
    parts: [
      { value: "route", label: "Route map", icon: Route },
      { value: "maps", label: "Trip maps", icon: MapIcon },
      { value: "weather", label: "Weather", icon: CloudSun },
    ],
  },
  {
    value: "sales",
    label: "Prices & dates",
    icon: PlaneTakeoff,
    parts: [
      { value: "prices", label: "Group price", icon: Users },
      { value: "departures", label: "Departures", icon: PlaneTakeoff },
    ],
  },
  { value: "bookings", label: "Bookings", icon: CalendarCheck },
  {
    value: "travel-info",
    label: "Travel info",
    icon: Info,
    parts: [
      { value: "info", label: "Useful info", icon: Info },
      { value: "know", label: "Know before you go", icon: BookOpen },
      { value: "packing", label: "Packing list", icon: Backpack },
      { value: "faqs", label: "FAQs", icon: CircleHelp },
    ],
  },
  { value: "seo", label: "SEO", icon: Search },
];

const partsOf = (tab: Tab) => tab.parts ?? [tab];

export default function PackageDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const canSeeBookings = usePermission("read:booking");
  const tabs = TABS.filter(({ value }) => value !== "bookings" || canSeeBookings);
  const newBookings = useNewBookingCount({ packageId: id }, canSeeBookings);
  const tab = tabs.flatMap(partsOf).find(({ value }) => value === searchParams.get("tab"))?.value ?? "basics";
  const group = tabs.find((item) => partsOf(item).some(({ value }) => value === tab));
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
  const updateWeather = useUpdatePackageWeather(id);
  const updateExtras = useUpdatePackageExtras(id);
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
          <Tabs
            tabs={tabs.map((item) => ({
              ...item,
              hasUnsavedChanges: partsOf(item).some(({ value }) => unsaved.includes(value)),
              ...(item.value === "bookings" && { newCount: newBookings }),
            }))}
            value={group?.value ?? tab}
            onChange={(value) => {
              const next = tabs.find((item) => item.value === value);
              // A click on the open tab stays on the open part.
              if (next && next !== group) openTab(partsOf(next)[0]!.value);
            }}
          />
          <PageCard>
            {group?.parts && (
              <SubTabs label={group.label} tabs={group.parts.map((part) => ({ ...part, hasUnsavedChanges: unsaved.includes(part.value) }))} value={tab} onChange={openTab} />
            )}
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
            <TabPanel name="weather" isOpen={tab === "weather"} onUnsavedChange={markUnsaved}>
              <PackageWeatherForm defaultValues={item.weather ?? null} onSubmit={save(updateWeather.mutateAsync)} />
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
            <TabPanel name="extras" isOpen={tab === "extras"} onUnsavedChange={markUnsaved}>
              <PackageExtrasForm defaultValues={item.extras ?? []} onSubmit={save(updateExtras.mutateAsync)} />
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
