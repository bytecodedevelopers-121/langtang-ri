export type SocialNetwork = "Facebook" | "X" | "LinkedIn" | "WhatsApp" | "Instagram" | "YouTube" | "TikTok";

export interface SocialLink {
  label: SocialNetwork;
  href: string;
}

export interface SiteSettings {
  email?: string;
  phone?: string;
  address?: string;
  openingHours?: string;
  /** The office on Google Maps: coordinates, or a place name it finds. Without it there is no map. */
  mapPlace?: string;
  socialLinks: SocialLink[];
  /** e.g. "G-AB12CD34EF" */
  googleAnalyticsId?: string;
  /** Proves to Google Search Console that the site is ours. */
  googleVerification?: string;
}
