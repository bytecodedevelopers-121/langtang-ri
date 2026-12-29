import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page/ContentPageView";
import { routes } from "@/config/routes";
import { getContentPage } from "@/features/pages/api/get-page";

// Also when there is no page yet, so that publishing it is noticed.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getContentPage("privacy-policy")) ?? notFound();
  return {
    title: page.metaTitle || "Privacy Policy",
    description: page.metaDescription || "How Langtang Ri Trekking & Expedition collects, uses, shares and protects your personal information.",
  };
}

/** Written in the admin under Pages. */
export default async function PrivacyPage() {
  const page = (await getContentPage("privacy-policy")) ?? notFound();

  return (
    <ContentPageView
      page={page}
      hero={{
        title: "Privacy Policy",
        description: "What we collect when you travel with us, why we need it, and who we share it with.",
        image: "/images/privacy/hero.webp",
        path: routes.privacy,
      }}
    />
  );
}
