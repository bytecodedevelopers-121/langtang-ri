import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page/ContentPageView";
import { routes } from "@/config/routes";
import { getContentPage } from "@/features/pages/api/get-page";

// Also when there is no page yet, so that publishing it is noticed.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getContentPage("travel-insurance")) ?? notFound();
  return {
    title: page.metaTitle || "Travel Insurance",
    description: page.metaDescription || "The travel insurance you need for a tour, trek or expedition with Langtang Ri, and insurers to consider in your country.",
  };
}

/** Written in the admin under Pages. */
export default async function TravelInsurancePage() {
  const page = (await getContentPage("travel-insurance")) ?? notFound();

  return (
    <ContentPageView
      page={page}
      hero={{
        title: "Travel Insurance",
        description: "The cover you need for each kind of trip, and insurers to consider.",
        image: "/images/travel-insurance/hero.webp",
        path: routes.travelInsurance,
      }}
    />
  );
}
