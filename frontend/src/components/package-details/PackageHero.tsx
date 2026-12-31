import Image from "next/image";
import type { ReactNode } from "react";
import type { PackageHeroData } from "@/features/packages/types/package-hero.types";
import { RouteExplorer } from "./RouteExplorer";

/** The route map with its stays or else the photo. On the package page and, with an `action` below, in the popup on the home page. */
export function PackageHero({ item, route, action }: PackageHeroData & { action?: ReactNode }) {
  if (route) return <RouteExplorer route={route} action={action} />;
  return (
    <>
      {item.image && (
        <div className="relative h-[280px] overflow-hidden rounded-[20px] bg-line sm:h-[468px]">
          <Image src={item.image} alt={item.imageAlt || item.name} fill preload sizes="(min-width: 1368px) 1320px, 100vw" className="object-cover" />
        </div>
      )}
      {action && <div className="mt-5 sm:ml-auto sm:max-w-[418px]">{action}</div>}
    </>
  );
}
