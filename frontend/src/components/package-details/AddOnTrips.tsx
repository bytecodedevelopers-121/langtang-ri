import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { RichText } from "@/components/ui/RichText";
import { routes } from "@/config/routes";
import type { AddOnPackage } from "@/features/packages/types/package.types";

/** Trips to combine with this one, chosen in the admin. */
export function AddOnTrips({ intro, packages }: { intro: string; packages: AddOnPackage[] }) {
  const [place, ...otherPlaces] = new Set(packages.map(({ destination }) => destination.name));
  return (
    <section id="add-ons" className="lg:scroll-mt-3 print:hidden">
      <h2 className="font-display text-[32px] leading-tight text-ink">Add-On Trekking Packages{otherPlaces.length === 0 && ` in ${place}`}</h2>
      <RichText html={intro} className="mt-4 leading-[26px] tracking-[0.025em]" />
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {packages.map((item) => <li key={item.slug} className="min-w-0"><AddOnCard item={item} /></li>)}
      </ul>
    </section>
  );
}

function AddOnCard({ item: { slug, name, image, imageAlt, days, description } }: { item: AddOnPackage }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[14px] bg-white shadow-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-brand">
      <div className="relative aspect-[16/9] overflow-hidden bg-line">
        {image && (
          <Image src={image} alt={imageAlt} fill sizes="(min-width: 1280px) 275px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
        )}
      </div>
      <div className="flex flex-1 flex-col px-[19px] pt-5 pb-6">
        <h3 className="font-display text-xl break-words text-ink group-hover:text-brand">
          {/* Covers the whole card. */}
          <Link href={routes.package(slug)} prefetch={false} className="outline-none after:absolute after:inset-0">{name}</Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{days} {days === 1 ? "Day" : "Days"}</p>
        {description && <p className="mt-2 leading-[26px] break-words">{description}</p>}
        <p aria-hidden="true" className="mt-auto flex items-center gap-1.5 pt-4 text-brand">View Package <ArrowRight strokeWidth={1.5} className="size-4" /></p>
      </div>
    </article>
  );
}
