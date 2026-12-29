import type { Metadata } from "next";
import { CustomTripForm } from "@/components/custom-trip/CustomTripForm";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { countries } from "@/features/bookings/data/countries";
import { getPackages } from "@/features/packages/api/get-packages";

export const metadata: Metadata = {
  title: "Custom Trip",
  description: "Tell us your dates, group and budget, and we’ll plan a private trek or tour in the Himalayas around you.",
};

export default async function CustomTripPage() {
  const activities = (await getPackages()).map(({ activity }) => activity.name);
  return (
    <>
      <BreadcrumbBar crumbs={[{ label: "Home", path: routes.home }, { label: "Custom Trip", path: routes.customTrip }]} />
      <div className="bg-surface pt-10 pb-14">
        <Container>
          <h1 className="text-center font-display text-4xl leading-[1.2] text-ink md:text-5xl">Custom Trip</h1>
          <div className="mx-auto mt-8 max-w-[979px] rounded-[20px] border border-line bg-white p-5 sm:p-10 lg:px-[54px]">
            <CustomTripForm tripTypes={[...new Set(activities), "Something else"]} countries={countries} />
          </div>
        </Container>
      </div>
    </>
  );
}
