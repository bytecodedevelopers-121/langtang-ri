import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@/components/layout/Analytics";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/features/site-settings/api/get-site-settings";
import { env, isProduction } from "@/lib/env";
import { fraunces, inter, jakarta, playfair } from "@/lib/fonts";
import { organizationJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";

const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.shortName}` },
  description: siteConfig.description,
  alternates: { canonical: "./" },
  robots: { index: isProduction, follow: isProduction },
  openGraph: { type: "website", siteName: siteConfig.name, locale: siteConfig.locale, url: "./" },
  twitter: { card: "summary_large_image" },
};

export async function generateMetadata(): Promise<Metadata> {
  const { googleVerification } = await getSiteSettings();
  return { ...metadata, ...(googleVerification && { verification: { google: googleVerification } }) };
}

export const viewport: Viewport = { themeColor: "#0f172a" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();
  // Visits to a test site shouldn't count.
  const analyticsId = isProduction ? settings.googleAnalyticsId : undefined;

  return (
    // The data attribute makes Next jump to the top of a new page. With smooth scrolling it stops one section down the home page.
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${fraunces.variable} ${playfair.variable} ${jakarta.variable}`}>
      {/* Browser extensions add attributes to the body before React loads. This covers the body tag alone, not what is in it. */}
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only z-50 rounded bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd(settings)) }} />
        <SiteHeader />
        <main id="main" className="grow">{children}</main>
        <SiteFooter settings={settings} hasCookieChoice={Boolean(analyticsId)} />
        {analyticsId && <Analytics id={analyticsId} />}
      </body>
    </html>
  );
}
