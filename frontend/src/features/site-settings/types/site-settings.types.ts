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
  socialLinks: SocialLink[];
}
