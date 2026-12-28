"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** A column of links. The page being viewed is shown in red, as in the design. */
export function FooterLinks({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={title}>
      <h2 className="font-serif text-2xl font-semibold text-body">{title}</h2>
      <ul className="mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              prefetch={false}
              aria-current={pathname === link.href ? "page" : undefined}
              className="inline-block py-1.5 leading-[26px] hover:text-brand aria-[current=page]:font-bold aria-[current=page]:text-brand"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
