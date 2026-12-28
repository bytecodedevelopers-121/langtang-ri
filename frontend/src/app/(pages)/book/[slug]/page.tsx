import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking/BookingForm";
import { TripSpecialist } from "@/components/booking/TripSpecialist";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { countries } from "@/features/bookings/data/countries";
import { sampleBookingOptions } from "@/features/bookings/data/sample-booking-options";
import { getPackage, getPackageDetails } from "@/features/packages/api/get-package-details";
import { getPackages } from "@/features/packages/api/get-packages";
import { getSiteSettings } from "@/features/site-settings/api/get-site-settings";
import { isProduction } from "@/lib/env";

type BookingPageProps = PageProps<"/book/[slug]">;

/** Not on the live site yet: its add-ons, discounts and payment wording are the design's examples. */
async function findPackage({ params }: BookingPageProps) {
  if (isProduction) notFound();
  return (await getPackage((await params).slug)) ?? notFound();
}

export async function generateStaticParams() {
  return (await getPackages()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: BookingPageProps): Promise<Metadata> {
  const { name } = await findPackage(props);
  return { title: `Book ${name}`, robots: { index: false } };
}

export default async function BookingPage(props: BookingPageProps) {
  const item = await findPackage(props);
  const [details, settings] = await Promise.all([getPackageDetails(item), getSiteSettings()]);
  const days = `${item.days} ${item.days === 1 ? "Day" : "Days"}`;
  const facts = [days, details?.maxAltitude && `Max Alt. ${details.maxAltitude.toLocaleString("en-US")}m`, details?.grade].filter(Boolean).join(" · ");

  return (
    <>
      <BreadcrumbBar
        crumbs={[
          { label: "Home", path: routes.home },
          { label: "Packages", path: routes.packages },
          { label: item.name, path: routes.package(item.slug) },
          { label: "Booking", path: routes.book(item.slug) },
        ]}
      />
      <Container className="pt-8 pb-16 lg:pt-10">
        <h1 className="mb-8 font-display text-4xl leading-[1.2] break-words text-ink md:text-5xl">Booking – {item.name} {days}</h1>
        <BookingForm
          item={item}
          facts={facts}
          defaultDate={details?.departures.find(({ spotsLeft }) => spotsLeft > 0)?.startDate ?? ""}
          departures={details?.departures ?? []}
          options={sampleBookingOptions}
          countries={countries}
        >
          <TripSpecialist settings={settings} />
        </BookingForm>
      </Container>
    </>
  );
}
