import type { Metadata } from "next";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { ContactForm } from "@/components/contact/ContactForm";
import { OfficeMap } from "@/components/contact/OfficeMap";
import { BreadcrumbBar } from "@/components/sections/BreadcrumbBar";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";
import { countries } from "@/features/bookings/data/countries";
import { getSiteSettings } from "@/features/site-settings/api/get-site-settings";

export const metadata: Metadata = {
  title: "Get In Touch",
  description: "Ask Langtang Ri Trekking & Expedition about a trek, tour or expedition. Send a message, call, or visit our office in Kathmandu.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <>
      <BreadcrumbBar crumbs={[{ label: "Home", path: routes.home }, { label: "Get In Touch", path: routes.contact }]} />
      <div className="bg-surface pt-10 pb-14">
        <Container>
          <h1 className="text-center font-display text-4xl leading-[1.2] text-ink md:text-5xl">Get In Touch</h1>
          <div className="mt-10 grid gap-8 rounded-[20px] bg-white lg:grid-cols-[minmax(0,526fr)_minmax(0,794fr)] lg:gap-0">
            <ContactDetails settings={settings} />
            <div className="grid px-5 pb-8 sm:px-8 lg:px-[50px] lg:py-7 lg:pr-8"><ContactForm countries={countries} /></div>
          </div>
        </Container>
      </div>
      {settings.mapPlace && <OfficeMap place={settings.mapPlace} />}
    </>
  );
}
