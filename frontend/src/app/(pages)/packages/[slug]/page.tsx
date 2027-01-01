import type { Metadata } from "next";
import { AddOnTrips } from "@/components/package-details/AddOnTrips";
import { BookingCard } from "@/components/package-details/BookingCard";
import { ExchangeRates } from "@/components/package-details/ExchangeRates";
import { MobileBookingBar } from "@/components/package-details/MobileBookingBar";
import { PackageActions } from "@/components/package-details/PackageActions";
import { PackageBody } from "@/components/package-details/PackageBody";
import { PackageFacts } from "@/components/package-details/PackageFacts";
import { PackageHero } from "@/components/package-details/PackageHero";
import { SectionNav } from "@/components/package-details/SectionNav";
import { StickyColumn } from "@/components/package-details/StickyColumn";
import { TravellerReviews } from "@/components/package-details/TravellerReviews";
import { PackageCard } from "@/components/packages/PackageCard";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes } from "@/config/routes";
import { getBookingOptions } from "@/features/bookings/api/get-booking-options";
import { bestGroupRate, lowestRate } from "@/features/bookings/lib/quote";
import { getExchangeRates } from "@/features/exchange-rates/api/get-exchange-rates";
import { getAddOnPackages, getPackage, getPackageDetails, getRelatedPackages } from "@/features/packages/api/get-package-details";
import { getPackages } from "@/features/packages/api/get-packages";
import { packageSections, type PackageSection } from "@/features/packages/lib/package-sections";
import { packageTitle } from "@/features/packages/lib/package-title";
import type { PackageDetails } from "@/features/packages/types/package-details.types";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { getPackageReviews } from "@/features/testimonials/api/get-testimonials";
import { redirectOrNotFound } from "@/lib/seo/redirect-or-not-found";
import { searchDescription } from "@/lib/seo/search-description";
import { faqJsonLd, serializeJsonLd, tripJsonLd } from "@/lib/seo/structured-data";

type PackagePageProps = PageProps<"/packages/[slug]">;

async function findPackage({ params }: PackagePageProps) {
  const { slug } = await params;
  return (await getPackage(slug)) ?? redirectOrNotFound(routes.package(slug));
}

export async function generateStaticParams() {
  return (await getPackages()).map(({ slug }) => ({ slug }));
}

/** Written for search engines in the admin or, until then, the start of the overview. */
function describe({ name, days, destination, activity, metaDescription }: TravelPackage, details: PackageDetails | null): string {
  return (
    metaDescription ||
    searchDescription(details?.overview ?? "") ||
    `${name}: ${days} ${days === 1 ? "day" : "days"} of ${activity.name.toLowerCase()} in ${destination.name} with Langtang Ri Trekking & Expedition.`
  );
}

export async function generateMetadata(props: PackagePageProps): Promise<Metadata> {
  const item = await findPackage(props);
  const { name, metaTitle, image, imageAlt } = item;
  return {
    title: metaTitle || name,
    description: describe(item, await getPackageDetails(item)),
    ...(image && { openGraph: { images: [{ url: image, alt: imageAlt || name }] } }),
  };
}

export default async function PackagePage(props: PackagePageProps) {
  const item = await findPackage(props);
  const [details, reviews, options, rates] = await Promise.all([getPackageDetails(item), getPackageReviews(item.slug), getBookingOptions(), getExchangeRates()]);
  const addOns = details ? await getAddOnPackages(item, details.addOns) : [];
  const related = await getRelatedPackages(item, addOns);
  const sections: PackageSection[] = details ? packageSections(details) : [];
  if (reviews.length > 0) sections.push({ id: "reviews", label: "Reviews" });
  const reviewsSection = reviews.length > 0 && <TravellerReviews reviews={reviews} tripName={item.name} />;
  const { departures, groupPrices } = details ?? { departures: [], groupPrices: [] };
  const title = packageTitle(item);
  const questions = details?.faqs.flatMap(({ items }) => items) ?? [];

  const from = lowestRate(item.price, departures, groupPrices, options);
  const exchangeRates = rates.length > 0 && <ExchangeRates rates={rates} from={from} />;
  const trip = tripJsonLd({ item, description: describe(item, details), itinerary: details?.itinerary ?? [], departures, from, reviews });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(trip) }} />
      {questions.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(questions)) }} />}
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
        <div className="mt-7"><PackageHero item={item} route={details?.route ?? null} /></div>
        <div className="mt-7"><PackageFacts item={item} details={details} /></div>
      </Container>

      {/* The links stay in view only as long as the sections do. */}
      <div className="mt-12 lg:mt-16">
        {sections.length > 1 && <SectionNav sections={sections} />}
        <Container className="grid gap-10 pt-10 lg:grid-cols-[minmax(0,866fr)_minmax(0,400fr)] lg:gap-[54px] lg:pt-12">
          <aside aria-label="Book this trip" className="min-w-0 lg:order-2 print:hidden">
            <StickyColumn>
              <BookingCard item={item} departures={departures} groupPrices={groupPrices} options={options} />
            </StickyColumn>
          </aside>
          {details ? (
            <PackageBody item={item} details={details} groupOffer={bestGroupRate(item.price, options, groupPrices)} afterPrices={exchangeRates} beforeFaqs={addOns.length > 0 && <AddOnTrips intro={details.addOns.intro} packages={addOns} />}>{reviewsSection}</PackageBody>
          ) : (
            <div className="min-w-0 space-y-10">{exchangeRates}{reviewsSection}</div>
          )}
        </Container>
      </div>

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
      <MobileBookingBar slug={item.slug} tripName={item.name} from={from} departures={departures} />
    </>
  );
}
