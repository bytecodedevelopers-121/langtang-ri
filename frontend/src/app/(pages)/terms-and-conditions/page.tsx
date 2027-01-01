import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page/ContentPageView";
import { routes } from "@/config/routes";
import { getContentPage } from "@/features/pages/api/get-page";

// Also when there is no page yet, so that publishing it is noticed.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getContentPage("terms-and-conditions")) ?? notFound();
  return {
    title: page.metaTitle || "Terms & Conditions",
    description: page.metaDescription || "The conditions for booking a trip with Langtang Ri Trekking & Expedition: deposits, payments, cancellations, insurance and safety.",
  };
}

/** Written in the admin under Pages. */
export default async function TermsPage() {
  const page = (await getContentPage("terms-and-conditions")) ?? notFound();

  return (
    <ContentPageView
      page={page}
      hero={{
        title: "Terms & Conditions",
        description: "Please read these conditions before you book a trip with us.",
        image: "/images/terms/hero.webp",
        path: routes.terms,
      }}
      hasShortSections
    />
  );
}
