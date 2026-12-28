import { Link } from "react-router-dom";
import { Backpack, MessageSquareQuote, Newspaper, UsersRound } from "lucide-react";
import { PATHS } from "@/constants/PATHS";
import { useAuthStore } from "@/store/auth.store";

const ACTIONS = [
  { label: "Add package", path: PATHS.PACKAGE_CREATE, icon: Backpack, permission: "create:package" },
  { label: "Write a blog post", path: PATHS.BLOG_CREATE, icon: Newspaper, permission: "create:blog" },
  { label: "Add testimonial", path: PATHS.TESTIMONIAL_CREATE, icon: MessageSquareQuote, permission: "create:testimonial" },
  { label: "Add team member", path: PATHS.TEAM_MEMBER_CREATE, icon: UsersRound, permission: "create:team" },
];

/** What staff add most often. */
export function QuickAdd() {
  const user = useAuthStore((s) => s.user);
  const allowed = ACTIONS.filter(({ permission }) => user?.isSuperAdmin || user?.permissions?.includes(permission));
  if (allowed.length === 0) return null;
  return (
    <nav aria-label="Quick add" className="flex flex-wrap gap-3">
      {allowed.map(({ label, path, icon: Icon }) => (
        <Link
          key={path}
          to={path}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:border-primary hover:text-primary"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
