import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BookingCard } from "@/components/package-details/BookingCard";
import { MobileBookingBar } from "@/components/package-details/MobileBookingBar";
import { PackageActions } from "@/components/package-details/PackageActions";
import { PackageBody } from "@/components/package-details/PackageBody";
import { PackageFacts } from "@/components/package-details/PackageFacts";
import { RouteExplorer } from "@/components/package-details/RouteExplorer";
import { PackageCard } from "@/components/packages/PackageCard";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import { getBookingOptions } from "@/features/bookings/api/get-booking-options";
import { lowestRate } from "@/features/bookings/lib/quote";
import { getPackage, getPackageDetails, getRelatedPackages } from "@/features/packages/api/get-package-details";
import { getPackages } from "@/features/packages/api/get-packages";
import { getPackageReviews } from "@/features/testimonials/api/get-testimonials";

type PackagePageProps = PageProps<"/packages/[slug]">;

async function findPackage({ params }: PackagePageProps) {
  return (await getPackage((await params).slug)) ?? notFound();
}

export async function generateStaticParams() {
  return (await getPackages()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: PackagePageProps): Promise<Metadata> {
  const { name, days, destination, activity, image } = await findPackage(props);
  return {
    title: name,
    description: `${name}: ${days} ${days === 1 ? "day" : "days"} of ${activity.name.toLowerCase()} in ${destination.name} with Langtang Ri Trekking & Expedition.`,
    ...(image && { openGraph: { images: [image] } }),
  };
}

export default async function PackagePage(props: PackagePageProps) {
  const item = await findPackage(props);
  const [details, related, reviews, options] = await Promise.all([getPackageDetails(item), getRelatedPackages(item), getPackageReviews(item.slug), getBookingOptions()]);
  const { departures, groupPrices } = details ?? { departures: [], groupPrices: [] };
  const title = `${item.name} – ${item.days} ${item.days === 1 ? "Day" : "Days"}`;

  return (
    <>
      <BreadcrumbBar
        crumbs={[
          { label: "Home", path: routes.home },
          { label: "Destinations", path: routes.destinations },
          { label: item.destination.name, path: routes.destination(item.destination.slug) },
          { label: title, path: routes.package(item.slug) },
        ]}
      />
      <Container className="pt-8 lg:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h1 className="min-w-0 font-display text-4xl leading-[1.2] break-words text-ink md:text-5xl">{title}</h1>
          <PackageActions title={title} />
        </div>
        <div className="mt-7">
          {details?.route ? (
            <RouteExplorer route={details.route} />
          ) : (
            item.image && (
              <div className="relative h-[280px] overflow-hidden rounded-[20px] bg-line sm:h-[468px]">
                <Image src={item.image} alt="" fill preload sizes="(min-width: 1368px) 1320px, 100vw" className="object-cover" />
              </div>
            )
          )}
        </div>
        <div className="mt-7"><PackageFacts item={item} details={details} /></div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,866fr)_minmax(0,400fr)] lg:gap-[54px]">
          <aside aria-label="Book this trip" className="min-w-0 lg:order-2 print:hidden"><BookingCard item={item} departures={departures} groupPrices={groupPrices} options={options} /></aside>
          {details && <PackageBody item={item} details={details} reviews={reviews} />}
        </div>
      </Container>

      {related.length > 0 && (
        <section className="py-16 lg:py-20 print:hidden">
          <Container>
            <SectionHeading title="Related Packages">More trips you may like, chosen by destination and activity.</SectionHeading>
            <ul className="mt-12 grid gap-x-6 gap-y-[30px] sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other) => <li key={other.slug} className="min-w-0"><PackageCard item={other} /></li>)}
            </ul>
          </Container>
        </section>
      )}
      <MobileBookingBar slug={item.slug} tripName={item.name} from={lowestRate(item.price, departures, groupPrices, options)} departures={departures} />
    </>
  );
}
