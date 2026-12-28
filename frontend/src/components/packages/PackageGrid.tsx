"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { PackageCard } from "./PackageCard";

const PAGE_SIZE = 9;

/** Give it a new `key` when the filters change, so it starts again from the first nine. */
export function PackageGrid({ packages }: { packages: TravelPackage[] }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const list = useRef<HTMLUListElement>(null);

  const showMore = () => {
    // Rendered straight away so the keyboard can carry on from the first new card.
    flushSync(() => setShown(shown + PAGE_SIZE));
    list.current?.children[shown]?.querySelector("a")?.focus({ preventScroll: true });
  };

  return (
    <>
      <ul ref={list} className="mt-10 grid gap-x-6 gap-y-[30px] sm:grid-cols-2 lg:mt-[78px] lg:grid-cols-3">
        {packages.slice(0, shown).map((item) => <li key={item.slug} className="min-w-0"><PackageCard item={item} /></li>)}
      </ul>
      {shown < packages.length && (
        <button
          type="button"
          onClick={showMore}
          className="mx-auto mt-12 flex h-[58px] items-center rounded-full bg-brand px-[30px] font-button text-[15px] text-white transition-colors hover:bg-brand-dark"
        >
          Show More
        </button>
      )}
    </>
  );
}
