"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import type { NavLink } from "@/config/navigation";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

const externalProps = (link: NavLink) =>
  link.isExternal ? { target: "_blank", rel: "noopener noreferrer" } : { prefetch: false };

/** Clear over the hero photo, solid once the page scrolls. Slides away while a page shows a bar of its own instead, unless the keyboard is in it. */
export function HeaderBar({ links }: { links: NavLink[] }) {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const closeMenu = () => menu.current?.close();

  return (
    <header className={cn("fixed inset-x-0 top-0 z-40 print:hidden text-blush transition-[translate,color,background-color] duration-300 [html:has([data-replaces-header])_&:not(:has(:focus-visible))]:-translate-y-[calc(100%+2rem)]", scrolled && "bg-ink/95 shadow-card")}>
      <div className="mx-auto flex h-[70px] w-full max-w-[1368px] items-center justify-between gap-4 px-5 sm:px-6">
        <Link href={routes.home} className="shrink-0">
          <Logo preload className="h-[50px] w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-6 text-sm min-[1400px]:gap-10 tracking-[0.025em]">
            {links.map((link) => (
              <li key={link.label} className="group relative">
                <Link href={link.href} {...externalProps(link)} className="flex items-center gap-2.5 py-3 whitespace-nowrap hover:text-white">
                  {link.label}
                  {link.children && (
                    <ChevronDown aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
                  )}
                </Link>
                {link.children && (
                  <ul className="invisible absolute top-full -left-5 min-w-56 rounded-xl bg-white py-2 text-body opacity-0 shadow-card transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {link.children.map((child) => (
                      <li key={child.label}>
                        <Link href={child.href} {...externalProps(child)} className="block px-5 py-2.5 hover:bg-blush hover:text-brand">
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          <ButtonLink href={routes.uploadImages} variant="ghost">Upload Images</ButtonLink>
          <ButtonLink href={routes.customTrip} arrow>Custom Trips</ButtonLink>
        </div>

        <button type="button" aria-label="Open menu" onClick={() => menu.current?.showModal()} className="grid size-11 place-items-center xl:hidden">
          <Menu aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(event) => event.target === event.currentTarget && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-white text-body backdrop:bg-ink/60"
      >
        <div className="flex min-h-full flex-col p-5">
          <button type="button" aria-label="Close menu" onClick={closeMenu} className="grid size-11 place-items-center self-end text-ink">
            <X aria-hidden="true" />
          </button>
          <nav aria-label="Mobile">
            <ul className="divide-y divide-line">
              {links.map((link) => (
                <li key={link.label} className="py-1">
                  {link.children ? (
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-display text-xl text-ink [&::-webkit-details-marker]:hidden">
                        {link.label}
                        <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
                      </summary>
                      <ul className="pb-3 pl-4">
                        {link.children.map((child) => (
                          <li key={child.label}>
                            <Link href={child.href} {...externalProps(child)} onClick={closeMenu} className="block py-2.5">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <Link href={link.href} {...externalProps(link)} onClick={closeMenu} className="block py-3 font-display text-xl text-ink">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-8">
            <ButtonLink href={routes.uploadImages} variant="outline">Upload Images</ButtonLink>
            <ButtonLink href={routes.customTrip} arrow>Custom Trips</ButtonLink>
          </div>
        </div>
      </dialog>
    </header>
  );
}
