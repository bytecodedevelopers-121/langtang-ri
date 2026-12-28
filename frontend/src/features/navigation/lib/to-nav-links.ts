import type { NavLink } from "@/config/navigation";

/** The fields used from `GET /menu-items/tree/by-key/:key`. */
export interface MenuItemNode {
  label: string;
  isExternal: boolean;
  externalLink: string | null;
  urlSegment: string | null;
  children: MenuItemNode[];
}

export function toNavLinks(items: MenuItemNode[]): NavLink[] {
  return items.map((item) => ({
    label: item.label,
    href: item.isExternal ? (item.externalLink ?? "/") : `/${(item.urlSegment ?? "").replace(/^\/+/, "")}`,
    isExternal: item.isExternal,
    children: item.children.length > 0 ? toNavLinks(item.children) : undefined,
  }));
}
