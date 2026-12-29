import { Clock, MapPinCheckInside, MountainSnow } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { StarRating } from "@/components/ui/StarRating";
import { routes } from "@/config/routes";
import type { TravelPackage } from "@/features/packages/types/package.types";

export function PackageCard({ item }: { item: TravelPackage }) {
  return (
    <article className="h-full overflow-hidden rounded-[14px] bg-white shadow-card">
      <div className="relative h-[284px] bg-line">
        {item.image && (
          <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1024px) 424px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        )}
        <p className="absolute top-[18px] left-[19px] flex h-[43px] items-center gap-2 rounded-[20px] bg-[#b45309] px-5 text-white">
          <Clock aria-hidden="true" strokeWidth={1.25} className="size-4" />
          {item.days} {item.days === 1 ? "Day" : "Days"}
        </p>
      </div>
      <div className="px-[19px] pt-5 pb-7">
        <h3 className="font-display text-xl font-light break-words text-ink">
          <Link href={routes.package(item.slug)} prefetch={false} className="hover:text-brand">{item.name}</Link>
        </h3>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-muted">
          <li className="flex items-center gap-2"><MapPinCheckInside aria-hidden="true" strokeWidth={1.25} className="size-[18px] text-brand" />{item.destination.name}</li>
          <li className="flex items-center gap-2"><MountainSnow aria-hidden="true" strokeWidth={1.25} className="size-[18px] text-brand" />{item.activity.name}</li>
        </ul>
        <p className="mt-2 text-lg text-muted">
          <span className="mr-3 font-serif text-2xl font-semibold text-ink">${item.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
          /Person
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          {item.reviews && (
            <p className="flex items-center gap-2.5 text-sm text-muted">
              <StarRating rating={item.reviews.rating} className="text-[#ffd338]" />({item.reviews.count} {item.reviews.count === 1 ? "Review" : "Reviews"})
            </p>
          )}
          <ButtonLink href={routes.book(item.slug)} variant="outline" arrow className="ml-auto" aria-label={`Book Now: ${item.name}`}>Book Now</ButtonLink>
        </div>
      </div>
    </article>
  );
}
