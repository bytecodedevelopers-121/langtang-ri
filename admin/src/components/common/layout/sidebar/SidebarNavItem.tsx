// src/components/common/layout/Sidebar/SidebarNavItem.tsx
import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, type LucideIcon } from "lucide-react";
import type { NavItem } from "./navConfig";

interface SidebarNavItemProps {
  item: NavItem;
  collapsed: boolean;
  /** How many are waiting. */
  count?: number;
}

/**
 * SidebarNavItem
 * Renders a single navigation link with optional submenu support.
 * Highlights the active route via NavLink's isActive prop.
 */
export function SidebarNavItem({ item, collapsed, count = 0 }: SidebarNavItemProps) {
  const { pathname } = useLocation();
  const holdsCurrentPage = Boolean(item.children?.some(({ path }) => pathname === path || pathname.startsWith(`${path}/`)));
  // Null until clicked: the submenu then follows the page that is open.
  const [toggled, setToggled] = useState<boolean | null>(null);
  const subOpen = toggled ?? holdsCurrentPage;
  const Icon: LucideIcon = item.icon;
  const hasChildren = item.children && item.children.length > 0;

  const baseItemClass =
    "group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 w-full cursor-pointer";
  const activeClass = "bg-brand-blue/15 text-white border-l-2 border-brand-blue pl-2.5";
  const inactiveClass =
    "text-slate-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent";

  // No room for a submenu: go straight to its first page.
  if (hasChildren && collapsed) {
    return (
      <Link to={item.children![0]!.path} title={item.label} aria-label={item.label} className={[baseItemClass, holdsCurrentPage ? activeClass : inactiveClass].join(" ")}>
        <Icon size={18} className="shrink-0" />
      </Link>
    );
  }

  if (hasChildren) {
    return (
      <div className="space-y-0.5">
        <button
          type="button"
          onClick={() => setToggled(!subOpen)}
          aria-expanded={subOpen}
          className={[baseItemClass, inactiveClass].join(" ")}
        >
          <Icon
            size={18}
            className="shrink-0 transform group-hover:scale-110 transition-transform duration-200 text-slate-500 group-hover:text-white"
          />
          <span className="flex-1 text-left">{item.label}</span>
          <ChevronDown
            size={14}
            className={["transition-transform duration-300 text-slate-500 group-hover:text-white", subOpen ? "rotate-180" : ""].join(" ")}
          />
        </button>

        {/* Submenu */}
        {subOpen && (
          <div className="mt-1 ml-5 border-l border-white/10 pl-3.5 space-y-1 animate-dropdown-enter">
            {item.children!.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={({ isActive }) =>
                  [
                    "group flex items-center px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200",
                    isActive
                      ? "bg-brand-blue/15 text-white"
                      : "text-slate-400 hover:text-white hover:bg-white/5",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={[
                      "w-1.5 h-1.5 rounded-full mr-2.5 transition-colors shrink-0",
                      isActive ? "bg-brand-blue" : "bg-slate-600 group-hover:bg-slate-400"
                    ].join(" ")} />
                    <span>{child.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.path}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        [baseItemClass, isActive ? activeClass : inactiveClass].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            className={[
              "shrink-0 transform group-hover:scale-110 transition-all duration-200",
              isActive ? "text-primary" : "text-slate-500 group-hover:text-white"
            ].join(" ")}
          />
          {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
          {count > 0 &&
            (collapsed ? (
              <span className="absolute top-1.5 right-3 h-2 w-2 rounded-full bg-red-500" />
            ) : (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] leading-4 font-semibold text-white">
                {count > 99 ? "99+" : count}
                <span className="sr-only"> waiting</span>
              </span>
            ))}
        </>
      )}
    </NavLink>
  );
}
