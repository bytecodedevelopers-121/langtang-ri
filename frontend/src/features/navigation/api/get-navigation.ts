import "server-only";
import { defaultNavigation, type NavLink } from "@/config/navigation";
import { apiGetOr } from "@/lib/api/api-client";
import { toNavLinks, type MenuItemNode } from "../lib/to-nav-links";

/** The header menu from the admin, or the built-in one while that menu is empty. */
export async function getNavigation(): Promise<NavLink[]> {
  const items = await apiGetOr<MenuItemNode[]>("/menu-items/tree/by-key/main_menu", { tags: ["navigation"] }, []);
  return items.length > 0 ? toNavLinks(items) : defaultNavigation;
}
