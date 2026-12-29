import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AssociationLogo } from "@/components/ui/AssociationLogo";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { getFeaturedPackages } from "@/features/packages/api/get-packages";
import { getFooterAssociations } from "@/features/site-pages/api/get-footer-associations";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";
import { CookieSettingsButton } from "./CookieNotice";
import { FooterLinks } from "./FooterLinks";

const quickLinks = [
  { label: "Home", href: routes.home },
  { label: "About us", href: routes.about },
  { label: "Certificates", href: routes.companyDocuments },
  { label: "Awards", href: routes.awards },
  { label: "Destinations", href: routes.destinations },
  { label: "Activities", href: routes.experiences },
  { label: "Contact us", href: routes.contact },
];

function ContactRow({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3.5 leading-[26px]">
      <Icon aria-hidden="true" strokeWidth={1.5} className="size-6 shrink-0 text-brand" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export async function SiteFooter({ settings, hasCookieChoice }: { settings: SiteSettings; hasCookieChoice: boolean }) {
  const { email, phone, address, openingHours, socialLinks } = settings;
  const [featured, associations] = await Promise.all([getFeaturedPackages(), getFooterAssociations()]);
  const packages = featured.slice(0, 7);
  const hasContact = Boolean(email || phone || address || openingHours);

  return (
    <footer className="print:hidden relative isolate overflow-hidden bg-white pt-16 pb-44 text-body lg:pb-48">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[383px]">
        <Image src="/images/layout/footer-mountains.webp" alt="" fill sizes="100vw" className="object-cover object-bottom" />
        <div className="absolute inset-0 bg-linear-to-b from-white to-transparent" />
      </div>

      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.75fr_0.85fr_1.15fr_1fr]">
          <div>
            <Logo tone="red" className="h-auto w-[283px] max-w-full" />
            <p className="mt-8 max-w-[300px] leading-[26px]">Customizable treks and tours across Nepal, Tibet, Bhutan and India.</p>
            {socialLinks.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {socialLinks.map(({ label, href }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-8 place-items-center rounded-full bg-blush text-brand transition-colors hover:bg-brand hover:text-white">
                      <SocialIcon network={label} className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {associations.length > 0 && (
              <ul aria-label="Associations" className="mt-8 flex flex-wrap items-center gap-4">
                {associations.map((item, index) => <li key={index}><AssociationLogo item={item} className="h-10 max-w-[152px]" /></li>)}
              </ul>
            )}
          </div>

          <div className="lg:pt-[84px]"><FooterLinks title="Quick Links" links={quickLinks} /></div>

          {packages.length > 0 && (
            <div className="lg:pt-[84px]">
              <FooterLinks title="Featured Packages" links={packages.map(({ name, slug }) => ({ label: name, href: routes.package(slug) }))} />
            </div>
          )}

          {hasContact && (
            <section aria-label="Contact details" className="lg:pt-[84px]">
              <h2 className="font-serif text-2xl font-semibold text-body">Contact Us</h2>
              <ul className="mt-[18px] space-y-2.5">
                {address && <ContactRow icon={MapPin}>{address}</ContactRow>}
                {email && <ContactRow icon={Mail}><a href={`mailto:${email}`} className="hover:text-brand">{email}</a></ContactRow>}
                {phone && <ContactRow icon={Phone}><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-brand">{phone}</a></ContactRow>}
                {openingHours && <ContactRow icon={Clock}>{openingHours}</ContactRow>}
              </ul>
            </section>
          )}
        </div>

        <ul className="mt-8 flex text-sm lg:justify-end">
          <li><Link href={routes.privacy} prefetch={false} className="hover:text-brand">Privacy Policy</Link></li>
          <li className="ml-3 border-l border-body pl-3"><Link href={routes.terms} prefetch={false} className="hover:text-brand">Terms &amp; Conditions</Link></li>
          {hasCookieChoice && <li className="ml-3 border-l border-body pl-3"><CookieSettingsButton /></li>}
        </ul>

        <div className="mt-3.5 flex flex-col gap-6 border-t border-muted pt-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="leading-[26px]">© {siteConfig.copyrightFrom} - {new Date().getFullYear()} All rights reserved. {siteConfig.name}</p>
            <p className="mt-1.5 text-sm">Designed &amp; Developed by <strong>Bytecode Developers</strong></p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p>We Accept</p>
            <Image src="/images/layout/payment-methods.webp" alt="Mastercard, Visa, PayPal and Apple Pay" width={224} height={32} unoptimized />
          </div>
        </div>
      </Container>
    </footer>
  );
}
