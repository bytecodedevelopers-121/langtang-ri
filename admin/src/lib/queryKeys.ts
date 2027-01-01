export const queryKeys = {
  // auth
  me: ["me"] as const,

  // users
  users: {
    all: ["users"] as const,
    list: (params?: object) => ["users", "list", params] as const,
    detail: (id: string) => ["users", id] as const,
  },

  // roles
  roles: {
    all: ["roles"] as const,
    list: (params?: object) => ["roles", "list", params] as const,
    detail: (id: string) => ["roles", id] as const,
  },

  // permissions
  permissions: {
    all: ["permissions"] as const,
  },

  // category types
  categoryTypes: {
    all: ["category-types"] as const,
    list: (params?: object) => ["category-types", "list", params] as const,
    detail: (id: string) => ["category-types", id] as const,
  },

  // categories
  categories: {
    all: ["categories"] as const,
    list: (params?: object) => ["categories", "list", params] as const,
    detail: (id: string) => ["categories", id] as const,
    tree: (typeId: string) => ["categories", "tree", typeId] as const,
  },

  // tags
  tags: {
    all: ["tags"] as const,
    list: (params?: object) => ["tags", "list", params] as const,
    detail: (id: string) => ["tags", id] as const,
  },

  // blog authors
  blogAuthors: {
    all: ["blog-authors"] as const,
    list: (params?: object) => ["blog-authors", "list", params] as const,
    detail: (id: string) => ["blog-authors", id] as const,
  },

  // packages
  packages: {
    all: ["packages"] as const,
  },

  // bookings
  bookings: {
    all: ["bookings"] as const,
    list: (params?: object) => ["bookings", "list", params] as const,
    departures: ["bookings", "departures"] as const,
    detail: (id: string) => ["bookings", "detail", id] as const,
  },

  bookingOptions: ["booking-options"] as const,

  // coupons
  coupons: {
    lists: ["coupons", "list"] as const,
    list: (params?: object) => ["coupons", "list", params] as const,
    detail: (id: string) => ["coupons", "detail", id] as const,
  },

  pageSeo: ["page-seo"] as const,

  // contacts
  contacts: {
    all: ["contacts"] as const,
    adminList: (params?: object) => ["contacts", "admin-list", params] as const,
    detail: (id: string) => ["contacts", "detail", id] as const,
  },

  // trek albums
  trekAlbums: {
    all: ["trek-albums"] as const,
    list: (params?: object) => ["trek-albums", "list", params] as const,
    detail: (id: string) => ["trek-albums", "detail", id] as const,
  },

  // website pages edited section by section
  sitePages: {
    detail: (key: string) => ["site-pages", key] as const,
    history: (key: string) => ["site-pages", key, "history"] as const,
    preview: (key: string) => ["site-pages", key, "preview"] as const,
  },
  cacheRefresh: ["cache-refresh"] as const,

  // media
  media: {
    all: ["media"] as const,
    list: (params?: object) => ["media", "list", params] as const,
    detail: (id: string) => ["media", id] as const,
  },

  // attachments (media linked to an owner entity, e.g. package featured image)
  attachments: {
    all: ["attachments"] as const,
    byOwner: (ownerType: string, ownerId: string | undefined, role?: string) =>
      ["attachments", ownerType, ownerId, role] as const,
  },

  // analytics
  analytics: {
    dashboard: (range: string) => ["analytics", "dashboard", range] as const,
  },

  // menu types
  menuTypes: {
    all: ["menu-types"] as const,
    list: (params?: object) => ["menu-types", "list", params] as const,
    detail: (id: string) => ["menu-types", id] as const,
  },

  // menu items (always typeId-scoped via the tree endpoint)
  menuItems: {
    all: ["menu-items"] as const,
    tree: (typeId: string) => ["menu-items", "tree", typeId] as const,
  },

  // global settings
  globalSettings: {
    all: ["global-settings"] as const,
    list: (params?: object) => ["global-settings", "list", params] as const,
    detail: (id: string) => ["global-settings", id] as const,
  },

  // global categories (settings groupings)
  globalCategories: {
    all: ["global-categories"] as const,
    list: (params?: object) => ["global-categories", "list", params] as const,
  },

  // redirects
  redirects: {
    all: ["redirects"] as const,
    list: (params?: object) => ["redirects", "list", params] as const,
    detail: (id: string) => ["redirects", id] as const,
  },

};
