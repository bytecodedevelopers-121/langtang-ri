export const PATHS = {
  HOME: "/",
  LOGIN: "/login",
  FORBIDDEN: "/403",
  NOT_FOUND: "/404",

  DASHBOARD: "/dashboard",
  PROFILE: "/profile",
  CHANGE_PASSWORD: "/change-password",

  USERS: "/users",
  USER_CREATE: "/users/create",
  USER_DETAIL: (id: string) => `/users/${id}`,

  ROLES: "/roles",
  ROLE_CREATE: "/roles/create",
  ROLE_DETAIL: (id: string) => `/roles/${id}`,

  PAGES: "/pages",
  PAGE_CREATE: "/pages/create",
  PAGE_DETAIL: (id: string) => `/pages/${id}`,

  CATEGORY_TYPES: "/category-types",
  CATEGORIES: "/categories",
  TAGS: "/tags",

  BLOG_AUTHORS: "/blog-authors",
  BLOGS: "/blogs",
  BLOG_CREATE: "/blogs/create",
  BLOG_DETAIL: (id: string) => `/blogs/${id}`,

  BOOKINGS: "/bookings",
  BOOKING_DETAIL: (id: string) => `/bookings/${id}`,
  BOOKINGS_WITH_COUPON: (couponId: string) => `/bookings?date=all&couponId=${couponId}`,
  BOOKING_OPTIONS: "/booking-options",

  COUPONS: "/coupons",
  COUPON_CREATE: "/coupons/create",
  COUPON_DETAIL: (id: string) => `/coupons/${id}`,

  CONTACTS: "/contacts",
  CONTACT_DETAIL: (id: string) => `/contacts?message=${id}`,
  TREK_ALBUMS: "/trek-albums",
  MEDIA: "/media",

  COMPANY_DOCUMENTS: "/company-documents",
  COMPANY_DOCUMENTS_OF: (type: string) => `/company-documents?type=${type}`,
  COMPANY_DOCUMENT_CREATE: "/company-documents/create",
  COMPANY_DOCUMENT_DETAIL: (id: string) => `/company-documents/${id}`,

  TEAM_MEMBERS: "/team-members",
  TEAM_MEMBER_CREATE: "/team-members/create",
  TEAM_MEMBER_DETAIL: (id: string) => `/team-members/${id}`,

  TESTIMONIALS: "/testimonials",
  TESTIMONIAL_CREATE: "/testimonials/create",
  TESTIMONIAL_DETAIL: (id: string) => `/testimonials/${id}`,

  DESTINATIONS: "/destinations",
  DESTINATION_CREATE: "/destinations/create",
  DESTINATION_DETAIL: (id: string) => `/destinations/${id}`,

  ACTIVITIES: "/activities",
  ACTIVITY_CREATE: "/activities/create",
  ACTIVITY_DETAIL: (id: string) => `/activities/${id}`,

  PACKAGES: "/packages",
  PACKAGE_CREATE: "/packages/create",
  PACKAGE_DETAIL: (id: string) => `/packages/${id}`,

  SEO: "/seo",
  SITE_PAGE: (key: string) => `/website/${key}`,

  MENU_TYPES: "/menu-types",
  MENU_ITEMS: (typeId: string) => `/menu-items/${typeId}`,

  GLOBAL_SETTINGS: "/global-settings",
  REDIRECTS: "/redirects",
} as const;
