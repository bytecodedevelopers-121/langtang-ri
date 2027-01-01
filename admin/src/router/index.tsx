/* eslint-disable react-refresh/only-export-components */
import { createBrowserRouter, Navigate } from "react-router-dom";
import { lazy, Suspense, type ReactNode } from "react";
import { PATHS } from "@/constants/PATHS";
import { FullPageSpinner } from "@/components/ui/FullPageSpinner";
import RouteErrorPage from "@/pages/RouteErrorPage";
import { PrivateRoute } from "@/components/guards/PrivateRoute";
import { PublicRoute } from "@/components/guards/PublicRoute";
import { PermissionRoute } from "@/components/guards/PermissionRoute";
import AppLayout from "@/components/layouts/AppLayout";
import { DashboardLayout } from "@/components/common/layout";

const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const ForbiddenPage = lazy(() => import("@/pages/ForbiddenPage"));
const SeoPage = lazy(() => import("@/pages/website/SeoPage"));
const PageEditorPage = lazy(() => import("@/pages/website/PageEditorPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));
const ProfilePage = lazy(() => import("@/pages/profile/ProfilePage"));
const ChangePasswordPage = lazy(() => import("@/pages/profile/ChangePasswordPage"));
const UsersPage = lazy(() => import("@/pages/admin/users/UsersPage"));
const CreateUserPage = lazy(() => import("@/pages/admin/users/CreateUserPage"));
const UserDetailPage = lazy(() => import("@/pages/admin/users/UserDetailPage"));
const RolesPage = lazy(() => import("@/pages/admin/roles/RolesPage"));
const CreateRolePage = lazy(() => import("@/pages/admin/roles/CreateRolePage"));
const RoleDetailPage = lazy(() => import("@/pages/admin/roles/RoleDetailPage"));

const PagesListPage = lazy(() => import("@/pages/content/pages/PagesPage"));
const CreatePagePage = lazy(() => import("@/pages/content/pages/CreatePagePage"));
const PageDetailPage = lazy(() => import("@/pages/content/pages/PageDetailPage"));
const CategoryTypesPage = lazy(() => import("@/pages/content/category-types/CategoryTypesPage"));
const CategoriesPage = lazy(() => import("@/pages/content/categories/CategoriesPage"));
const TagsPage = lazy(() => import("@/pages/content/tags/TagsPage"));
const BlogAuthorsPage = lazy(() => import("@/pages/content/blog-authors/BlogAuthorsPage"));
const BlogsPage = lazy(() => import("@/pages/content/blogs/BlogsPage"));
const CreateBlogPage = lazy(() => import("@/pages/content/blogs/CreateBlogPage"));
const BlogDetailPage = lazy(() => import("@/pages/content/blogs/BlogDetailPage"));
const CompanyDocumentsPage = lazy(() => import("@/pages/content/company-documents/CompanyDocumentsPage"));
const CreateCompanyDocumentPage = lazy(() => import("@/pages/content/company-documents/CreateCompanyDocumentPage"));
const CompanyDocumentDetailPage = lazy(() => import("@/pages/content/company-documents/CompanyDocumentDetailPage"));
const TeamMembersPage = lazy(() => import("@/pages/content/team-members/TeamMembersPage"));
const CreateTeamMemberPage = lazy(() => import("@/pages/content/team-members/CreateTeamMemberPage"));
const TeamMemberDetailPage = lazy(() => import("@/pages/content/team-members/TeamMemberDetailPage"));
const DestinationsPage = lazy(() => import("@/pages/content/destinations/DestinationsPage"));
const CreateDestinationPage = lazy(() => import("@/pages/content/destinations/CreateDestinationPage"));
const DestinationDetailPage = lazy(() => import("@/pages/content/destinations/DestinationDetailPage"));
const ActivitiesPage = lazy(() => import("@/pages/content/activities/ActivitiesPage"));
const CreateActivityPage = lazy(() => import("@/pages/content/activities/CreateActivityPage"));
const ActivityDetailPage = lazy(() => import("@/pages/content/activities/ActivityDetailPage"));
const PackagesPage = lazy(() => import("@/pages/content/packages/PackagesPage"));
const CreatePackagePage = lazy(() => import("@/pages/content/packages/CreatePackagePage"));
const PackageDetailPage = lazy(() => import("@/pages/content/packages/PackageDetailPage"));
const TestimonialsPage = lazy(() => import("@/pages/content/testimonials/TestimonialsPage"));
const CreateTestimonialPage = lazy(() => import("@/pages/content/testimonials/CreateTestimonialPage"));
const TestimonialDetailPage = lazy(() => import("@/pages/content/testimonials/TestimonialDetailPage"));
const BookingsPage = lazy(() => import("@/pages/content/bookings/BookingsPage"));
const CouponsPage = lazy(() => import("@/pages/content/coupons/CouponsPage"));
const CreateCouponPage = lazy(() => import("@/pages/content/coupons/CreateCouponPage"));
const CouponDetailPage = lazy(() => import("@/pages/content/coupons/CouponDetailPage"));
const BookingOptionsPage = lazy(() => import("@/pages/content/booking-options/BookingOptionsPage"));
const BookingDetailPage = lazy(() => import("@/pages/content/bookings/BookingDetailPage"));
const TrekAlbumsPage = lazy(() => import("@/pages/content/trek-albums/TrekAlbumsPage"));
const ContactsPage = lazy(() => import("@/pages/content/contacts/ContactsPage"));
const MediaLibraryPage = lazy(() => import("@/pages/content/media/MediaLibraryPage"));
const MenuTypesPage = lazy(() => import("@/pages/content/menu-types/MenuTypesPage"));
const MenuItemsPage = lazy(() => import("@/pages/content/menu-items/MenuItemsPage"));
const GlobalSettingsPage = lazy(() => import("@/pages/content/global-settings/GlobalSettingsPage"));
const RedirectsPage = lazy(() => import("@/pages/content/redirects/RedirectsPage"));

// add more as you build them

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<FullPageSpinner />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <PublicRoute />,
        children: [{ path: PATHS.LOGIN, element: withSuspense(<LoginPage />) }],
      },
      {
        element: <PrivateRoute />,
        children: [
          { path: PATHS.HOME, element: <Navigate to={PATHS.DASHBOARD} replace /> },
          {
            element: <DashboardLayout />,
            children: [
              // Inside the layout, so the menu stays when a page fails.
              {
                errorElement: <RouteErrorPage />,
                children: [
                  { path: "profile", element: withSuspense(<ProfilePage />) },
                  { path: "change-password", element: withSuspense(<ChangePasswordPage />) },
                  // No permission needed — any authenticated user
                  { path: "dashboard", element: withSuspense(<DashboardPage />) },
                  {
                    element: <PermissionRoute permission="read:role" />,
                    children: [
                      { path: "roles", element: withSuspense(<RolesPage />) },
                      { path: "roles/:id", element: withSuspense(<RoleDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:role" />,
                    children: [{ path: "roles/create", element: withSuspense(<CreateRolePage />) }],
                  },

                  {
                    element: <PermissionRoute permission="read:user" />,
                    children: [
                      { path: "users", element: withSuspense(<UsersPage />) },
                      { path: "users/:id", element: withSuspense(<UserDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:user" />,
                    children: [{ path: "users/create", element: withSuspense(<CreateUserPage />) }],
                  },

                  {
                    element: <PermissionRoute permission="read:page" />,
                    children: [
                      { path: "pages", element: withSuspense(<PagesListPage />) },
                      { path: "pages/:id", element: withSuspense(<PageDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:page" />,
                    children: [{ path: "pages/create", element: withSuspense(<CreatePagePage />) }],
                  },

                  {
                    element: <PermissionRoute permission="read:category" />,
                    children: [
                      { path: "category-types", element: withSuspense(<CategoryTypesPage />) },
                      { path: "categories", element: withSuspense(<CategoriesPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="read:tag" />,
                    children: [{ path: "tags", element: withSuspense(<TagsPage />) }],
                  },

                  {
                    element: <PermissionRoute permission="read:blog" />,
                    children: [
                      { path: "blog-authors", element: withSuspense(<BlogAuthorsPage />) },
                      { path: "blogs", element: withSuspense(<BlogsPage />) },
                      { path: "blogs/:id", element: withSuspense(<BlogDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:blog" />,
                    children: [{ path: "blogs/create", element: withSuspense(<CreateBlogPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:document" />,
                    children: [
                      { path: "company-documents", element: withSuspense(<CompanyDocumentsPage />) },
                      { path: "company-documents/:id", element: withSuspense(<CompanyDocumentDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:document" />,
                    children: [{ path: "company-documents/create", element: withSuspense(<CreateCompanyDocumentPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:team" />,
                    children: [
                      { path: "team-members", element: withSuspense(<TeamMembersPage />) },
                      { path: "team-members/:id", element: withSuspense(<TeamMemberDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:team" />,
                    children: [{ path: "team-members/create", element: withSuspense(<CreateTeamMemberPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:destination" />,
                    children: [
                      { path: "destinations", element: withSuspense(<DestinationsPage />) },
                      { path: "destinations/:id", element: withSuspense(<DestinationDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:destination" />,
                    children: [{ path: "destinations/create", element: withSuspense(<CreateDestinationPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:activity" />,
                    children: [
                      { path: "activities", element: withSuspense(<ActivitiesPage />) },
                      { path: "activities/:id", element: withSuspense(<ActivityDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:activity" />,
                    children: [{ path: "activities/create", element: withSuspense(<CreateActivityPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:package" />,
                    children: [
                      { path: "packages", element: withSuspense(<PackagesPage />) },
                      { path: "packages/:id", element: withSuspense(<PackageDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:package" />,
                    children: [{ path: "packages/create", element: withSuspense(<CreatePackagePage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:testimonial" />,
                    children: [
                      { path: "testimonials", element: withSuspense(<TestimonialsPage />) },
                      { path: "testimonials/:id", element: withSuspense(<TestimonialDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:testimonial" />,
                    children: [{ path: "testimonials/create", element: withSuspense(<CreateTestimonialPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:booking" />,
                    children: [
                      { path: "bookings", element: withSuspense(<BookingsPage />) },
                      { path: "bookings/:id", element: withSuspense(<BookingDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="read:booking-options" />,
                    children: [{ path: "booking-options", element: withSuspense(<BookingOptionsPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:coupon" />,
                    children: [
                      { path: "coupons", element: withSuspense(<CouponsPage />) },
                      { path: "coupons/:id", element: withSuspense(<CouponDetailPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="create:coupon" />,
                    children: [{ path: "coupons/create", element: withSuspense(<CreateCouponPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:album" />,
                    children: [{ path: "trek-albums", element: withSuspense(<TrekAlbumsPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:contact" />,
                    children: [{ path: "contacts", element: withSuspense(<ContactsPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:media" />,
                    children: [{ path: "media", element: withSuspense(<MediaLibraryPage />) }],
                  },

                  {
                    element: <PermissionRoute permission="read:website" />,
                    children: [
                      { path: "website/:key", element: withSuspense(<PageEditorPage />) },
                      { path: "seo", element: withSuspense(<SeoPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="read:menu" />,
                    children: [
                      { path: "menu-types", element: withSuspense(<MenuTypesPage />) },
                      { path: "menu-items/:typeId", element: withSuspense(<MenuItemsPage />) },
                    ],
                  },
                  {
                    element: <PermissionRoute permission="read:settings" />,
                    children: [{ path: "global-settings", element: withSuspense(<GlobalSettingsPage />) }],
                  },
                  {
                    element: <PermissionRoute permission="read:redirect" />,
                    children: [{ path: "redirects", element: withSuspense(<RedirectsPage />) }],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: PATHS.FORBIDDEN, element: withSuspense(<ForbiddenPage />) },
      { path: "*", element: withSuspense(<NotFoundPage />) },
    ],
  },
]);
