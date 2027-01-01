import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import type { Destination } from "@/features/destinations/types/destination.types";

interface DestinationCardProps {
  destination: Destination;
  packageCount: number;
  /** Its page, when that isn't a destination's: also used for the regions. */
  href?: string;
}

export function DestinationCard({ destination, packageCount, href = routes.destination(destination.slug) }: DestinationCardProps) {
  const { name, tagline, image } = destination;
  const detail = packageCount > 0 ? `${packageCount} ${packageCount === 1 ? "Package" : "Packages"}` : tagline;

  return (
    <li className="group relative flex aspect-[424/568] items-end overflow-hidden rounded-[20px] bg-ink p-4 sm:p-6">
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 424px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/75 to-transparent" />
      <div className="relative w-full rounded-[10px] bg-white/10 px-6 py-7 text-surface backdrop-blur-[2px] sm:px-10">
        <h2 className="font-serif text-2xl font-semibold break-words">{name}</h2>
        {detail && <p className="mt-2 leading-[26px] break-words">{detail}</p>}
        <ButtonLink href={href} variant="ghost" arrow className="mt-4 max-w-full">
          <span className="truncate">Explore {name}</span>
        </ButtonLink>
      </div>
    </li>
  );
}
