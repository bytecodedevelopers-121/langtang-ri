// src/components/common/layout/Sidebar/navConfig.ts
import {
  CalendarCheck,
  FileCheck,
  FileText,
  Image,
  Images,
  LayoutDashboard,
  Link2,
  ListTree,
  Lock,
  Mail,
  MapPinned,
  Mountain,
  Backpack,
  MessageSquareQuote,
  Newspaper,
  Search,
  Settings,
  SlidersHorizontal,
  ShieldCheck,
  TicketPercent,
  UserCog,
  UsersRound,
  Users2,
  type LucideIcon,
} from "lucide-react";
import { PATHS } from "@/constants/PATHS";
import type { NavCount } from "@/hooks/queries/useNavCounts";

export type NavSection = "overview" | "sales" | "trips" | "content" | "website" | "system" | "account";

export interface NavChild {
  label: string;
  path: string;
  /** Needed to see it. Left out: everyone who is signed in. */
  permission?: string;
}

export interface NavItem extends NavChild {
  icon: LucideIcon;
  section: NavSection;
  /** Shows how many are waiting, next to the label. */
  count?: NavCount;
  /** Opens a submenu instead of a page. It shows once any of these may be seen. */
  children?: NavChild[];
}

/** One click to each list; adding something new is a button on the list itself and on the dashboard. */
export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: PATHS.DASHBOARD, icon: LayoutDashboard, section: "overview", },
  { label: "Bookings", path: PATHS.BOOKINGS, icon: CalendarCheck, permission: "read:booking", section: "sales", count: "newBookings" },
  { label: "Booking Options", path: PATHS.BOOKING_OPTIONS, icon: SlidersHorizontal, permission: "read:booking-options", section: "sales" },
  { label: "Coupons", path: PATHS.COUPONS, icon: TicketPercent, permission: "read:coupon", section: "sales" },
  { label: "Contact Messages", path: PATHS.CONTACTS, icon: Mail, permission: "read:contact", section: "sales", count: "unreadMessages" },
  { label: "Packages", path: PATHS.PACKAGES, icon: Backpack, permission: "read:package", section: "trips", },
  { label: "Destinations", path: PATHS.DESTINATIONS, icon: MapPinned, permission: "read:destination", section: "trips", },
  { label: "Activities", path: PATHS.ACTIVITIES, icon: Mountain, permission: "read:activity", section: "trips", },
  { label: "Blogs", path: PATHS.BLOGS, icon: Newspaper, section: "content",
    children: [
      { label: "All Blogs", path: PATHS.BLOGS, permission: "read:blog" },
      { label: "Authors", path: PATHS.BLOG_AUTHORS, permission: "read:blog" },
      { label: "Categories", path: PATHS.CATEGORIES, permission: "read:category" },
      { label: "Category Types", path: PATHS.CATEGORY_TYPES, permission: "read:category" },
      { label: "Tags", path: PATHS.TAGS, permission: "read:tag" },
    ],
 },
  { label: "Testimonials", path: PATHS.TESTIMONIALS, icon: MessageSquareQuote, permission: "read:testimonial", section: "content", },
  { label: "Trek Albums", path: PATHS.TREK_ALBUMS, icon: Images, permission: "read:album", section: "content", count: "newAlbums" },
  { label: "Team", path: PATHS.TEAM_MEMBERS, icon: UsersRound, permission: "read:team", section: "content", },
  { label: "Documents & Awards", path: PATHS.COMPANY_DOCUMENTS, icon: FileCheck, permission: "read:document", section: "content", },
  { label: "Media Library", path: PATHS.MEDIA, icon: Image, permission: "read:media", section: "content", },
  { label: "Pages", path: PATHS.SITE_PAGE("home"), icon: FileText, section: "website",
    children: [
      { label: "Home", path: PATHS.SITE_PAGE("home"), permission: "read:website" },
      { label: "About Us", path: PATHS.SITE_PAGE("about"), permission: "read:website" },
      { label: "Managing Director", path: PATHS.SITE_PAGE("managing-director"), permission: "read:website" },
      { label: "Permits & Costs", path: PATHS.SITE_PAGE("permits-and-costs"), permission: "read:website" },
      { label: "Exclusive Vehicles", path: PATHS.SITE_PAGE("exclusive-vehicles"), permission: "read:website" },
      { label: "Terms & Policies", path: PATHS.PAGES, permission: "read:page" },
    ],
  },
  { label: "Menus", path: PATHS.MENU_TYPES, icon: ListTree, permission: "read:menu", section: "website", },
  { label: "SEO", path: PATHS.SEO, icon: Search, permission: "read:website", section: "website", },
  { label: "Redirects", path: PATHS.REDIRECTS, icon: Link2, permission: "read:redirect", section: "website", },
  { label: "Global Settings", path: PATHS.GLOBAL_SETTINGS, icon: Settings, permission: "read:settings", section: "website", },
  { label: "Users", path: PATHS.USERS, icon: Users2, permission: "read:user", section: "system", },
  { label: "Roles", path: PATHS.ROLES, icon: ShieldCheck, permission: "read:role", section: "system", },
  { label: "Profile Management", path: PATHS.PROFILE, icon: UserCog, section: "account", },
  { label: "Change Password", path: PATHS.CHANGE_PASSWORD, icon: Lock, section: "account", },
];
