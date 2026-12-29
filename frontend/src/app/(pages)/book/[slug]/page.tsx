import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BookingForm } from "@/components/booking/BookingForm";
import { TripSpecialist } from "@/components/booking/TripSpecialist";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { countries } from "@/features/bookings/data/countries";
import { getBookingOptions } from "@/features/bookings/api/get-booking-options";
import { getPackage, getPackageDetails } from "@/features/packages/api/get-package-details";
import { getPackages } from "@/features/packages/api/get-packages";
import { getSiteSettings } from "@/features/site-settings/api/get-site-settings";
import { isProduction } from "@/lib/env";

type BookingPageProps = PageProps<"/book/[slug]">;

/** While staff have booking closed, the live site's Book Now buttons lead to the contact page. */
async function load({ params }: BookingPageProps) {
  const [item, options] = await Promise.all([getPackage((await params).slug), getBookingOptions()]);
  if (!item) notFound();
  if (isProduction && !options.isOpen) redirect(routes.contact);
  return { item, options };
}

export async function generateStaticParams() {
  return (await getPackages()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: BookingPageProps): Promise<Metadata> {
  const { item } = await load(props);
  return { title: `Book ${item.name}`, robots: { index: false } };
}

export default async function BookingPage(props: BookingPageProps) {
  const { item, options } = await load(props);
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
          groupPrices={details?.groupPrices ?? []}
          options={options}
          countries={countries}
        >
          <TripSpecialist settings={settings} />
        </BookingForm>
      </Container>
    </>
  );
}
