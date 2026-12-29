import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

function Row({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3.5 leading-[26px]">
      <Icon aria-hidden="true" strokeWidth={1.5} className="size-6 shrink-0" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

/** The red panel beside the contact form. */
export function ContactDetails({ settings: { address, email, phone, openingHours, socialLinks } }: { settings: SiteSettings }) {
  return (
    <section aria-label="Contact information" className="relative isolate flex min-h-[480px] flex-col overflow-hidden rounded-[20px] bg-linear-to-br from-brand to-brand-dark p-8 text-blush sm:px-[46px] sm:pt-16 sm:pb-12">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image src="/images/contact/trekker.svg" alt="" fill unoptimized className="object-contain object-left-bottom" />
        <div className="absolute -top-[69px] -right-[75px] size-[236px] rounded-full bg-white/10" />
        <div className="absolute top-[63px] right-[93px] size-[99px] rounded-full bg-white/10" />
      </div>
      <h2 className="font-display text-[32px] leading-[1.2]">Contact Information</h2>
      <p className="mt-2 text-lg">Write to us, or reach us directly.</p>
      <ul className="mt-12 mb-16 space-y-[18px] sm:mt-[72px]">
        {address && <Row icon={MapPin}>{address}</Row>}
        {email && <Row icon={Mail}><a href={`mailto:${email}`} className="hover:underline">{email}</a></Row>}
        {phone && <Row icon={Phone}><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:underline">{phone}</a></Row>}
        {openingHours && <Row icon={Clock}>{openingHours}</Row>}
      </ul>
      {socialLinks.length > 0 && (
        <ul className="mt-auto flex flex-wrap gap-2.5">
          {socialLinks.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-8 place-items-center rounded-full bg-blush text-brand transition-colors hover:bg-white">
                <SocialIcon network={label} className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
