import { useAuthStore } from "@/store/auth.store";
import { useNavCounts } from "@/hooks/queries/useNavCounts";
import { SidebarNavItem } from "./SidebarNavItem";
import { NAV_ITEMS, type NavSection } from "./navConfig";

interface SidebarNavProps {
  collapsed: boolean;
}

const SECTION_ORDER: NavSection[] = ["overview", "sales", "trips", "content", "website", "system", "account"];
const SECTION_LABELS: Record<NavSection, string> = {
  overview: "Overview",
  sales: "Sales",
  trips: "Trips",
  content: "Content",
  website: "Website",
  system: "System",
  account: "Account",
};

/**
 * SidebarNav
 * Renders the full navigation menu, filtered by permission —
 * superAdmin always sees every item.
 */
export function SidebarNav({ collapsed }: SidebarNavProps) {
  const isSuperAdmin = useAuthStore((s) => s.user?.isSuperAdmin ?? false);
  const permissions = useAuthStore((s) => s.user?.permissions ?? []);

  const counts = useNavCounts();

  const hasPermission = (permission?: string) => {
    if (isSuperAdmin) return true;
    if (!permission) return true;
    return permissions.includes(permission);
  };

  const visibleItems = NAV_ITEMS.map((item) => ({ ...item, children: item.children?.filter((child) => hasPermission(child.permission)) })).filter((item) =>
    item.children ? item.children.length > 0 : hasPermission(item.permission),
  );

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
      {SECTION_ORDER.map((section) => {
        const items = visibleItems.filter((item) => item.section === section);
        if (items.length === 0) return null;

        return (
          <div key={section} className="space-y-1">
            {!collapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {SECTION_LABELS[section]}
              </p>
            )}
            {items.map((item) => (
              <SidebarNavItem
                key={item.path}
                item={item}
                collapsed={collapsed}
                count={item.count && counts[item.count]}
              />
            ))}
          </div>
        );
      })}
    </nav>
  );
}
