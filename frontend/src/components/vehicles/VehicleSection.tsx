import { RichText } from "@/components/ui/RichText";
import type { Vehicle } from "@/features/site-pages/types/vehicles.types";
import { parseLabelledLines } from "@/lib/content/labelled-lines";
import { toRichHtml } from "@/lib/content/rich-text";
import { VehicleGallery } from "./VehicleGallery";

export function VehicleSection({ id, vehicle }: { id: string; vehicle: Vehicle }) {
  const { title, description, image, image2, image3, image4, featuresHeading, features, closing } = vehicle;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="leading-[26px] tracking-[0.01em] text-ink">
      <h2 id={`${id}-title`} className="font-display text-4xl leading-[1.2] md:text-[40px]">{title}</h2>
      <RichText html={toRichHtml(description)} className="mt-4" />
      <VehicleGallery vehicle={title} photos={[image, image2, image3, image4].filter(Boolean)} />
      <h3 className="mt-7 font-display text-3xl leading-[1.2] md:text-[32px]">{featuresHeading}</h3>
      <ul className="mt-5 space-y-4">
        {parseLabelledLines(features).map(({ label, text }, index) => (
          <li key={index} className="relative pl-[27px] before:absolute before:top-[5px] before:left-0 before:size-[15px] before:rounded-full before:bg-[#2e7d32]">
            <strong className="block">{label}</strong>
            <span className="mt-1.5 block">{text}</span>
          </li>
        ))}
      </ul>
      {closing && <p className="mt-[18px]">{closing}</p>}
    </section>
  );
}
