import Image from "next/image";
import type { HeritageHighlight } from "@/features/site-pages/types/permits.types";

export function HeritageHighlights({ sites }: { sites: HeritageHighlight[] }) {
  return (
    <ul className="mt-14 grid gap-6 md:grid-cols-3">
      {sites.map(({ name, text, image }, index) => (
        <li key={index} className="relative flex aspect-[423/461] items-end md:max-lg:aspect-[2/3] overflow-hidden rounded-[20px] bg-ink">
          {image && <Image src={image} alt="" fill sizes="(min-width: 768px) 423px, 100vw" className="object-cover" />}
          {/* The shading is the text's own background, so it always reaches above the name. */}
          <div className="relative w-full bg-linear-to-t from-black/90 via-black/60 via-60% to-transparent p-6 pt-20 text-surface lg:px-[31px]">
            <h3 className="font-display text-xl">{name}</h3>
            <p className="mt-1.5 leading-[26px]">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
