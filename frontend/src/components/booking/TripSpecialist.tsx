import { Mail, Phone } from "lucide-react";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

export function TripSpecialist({ settings: { phone, email } }: { settings: SiteSettings }) {
  if (!phone && !email) return null;
  return (
    <section aria-label="Help with your booking" className="mt-6 rounded-xl bg-linear-to-br from-brand to-brand-dark p-6 text-sm leading-6 text-white">
      <p className="inline-block rounded-full border border-white/80 bg-white/30 px-5 py-1.5 text-xs">24/7 Trip Specialist</p>
      <p className="mt-2">Questions about Lukla flights, permits, or private group rates? Speak directly with our Kathmandu team.</p>
      <ul className="mt-1 flex flex-wrap gap-x-5">
        {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 hover:underline"><Phone aria-hidden="true" className="size-4" />{phone}</a></li>}
        {email && <li className="min-w-0"><a href={`mailto:${email}`} className="flex items-center gap-2 break-all hover:underline"><Mail aria-hidden="true" className="size-4 shrink-0" />{email}</a></li>}
      </ul>
    </section>
  );
}
