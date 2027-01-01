import { ArrowIcon } from "@/components/ui/ArrowIcon";

/** Google's map of the office. Loads only when scrolled to. */
export function OfficeMap({ place }: { place: string }) {
  const query = encodeURIComponent(place);
  return (
    <section aria-label="Map" className="relative h-[480px] bg-line print:hidden">
      <iframe title="Our office on Google Maps" src={`https://www.google.com/maps?q=${query}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${query}`}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-12 left-1/2 inline-flex h-[58px] -translate-x-1/2 items-center gap-1.5 rounded-full bg-brand px-[30px] font-button text-[15px] whitespace-nowrap text-white shadow-card transition-colors hover:bg-brand-dark md:right-[60px] md:left-auto md:translate-x-0"
      >
        Open in Google Maps
        <ArrowIcon />
      </a>
    </section>
  );
}
