import Image from "next/image";
import type { RestrictedArea } from "@/features/site-pages/types/permits.types";

export function RestrictedAreas({ areas }: { areas: RestrictedArea[] }) {
  return (
    <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {areas.map(({ name, tagline, image, fee, feeNote }, index) => (
        <li key={index} className="overflow-hidden rounded-[10px] border border-line bg-white">
          <div className="relative aspect-[311/202] bg-line">
            {image && <Image src={image} alt="" fill sizes="(min-width: 1024px) 311px, (min-width: 640px) 50vw, 100vw" className="object-cover" />}
          </div>
          <div className="px-3 pt-3.5 pb-4">
            <p className="text-[#a8570a]">{tagline}</p>
            <h3 className="mt-1.5 border-b border-line pb-1.5 font-display text-xl text-ink">{name}</h3>
            <p className="mt-2 text-lg font-bold text-brand">{fee}</p>
            <p className="mt-0.5 text-sm text-muted">{feeNote}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
