import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { isProduction } from "@/lib/env";
import type { SiteSettings, SocialNetwork } from "../types/site-settings.types";

/** Global Settings keys in the admin that become social links, in display order. */
const SOCIAL_KEYS: Record<string, SocialNetwork> = {
  facebook: "Facebook",
  twitter: "X",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
};

/** The design's contact details, unconfirmed, so they never reach the live site. */
const SAMPLE_CONTACT: Record<string, string> = {
  address: "Dandagaun, Tarkeshwor-9, Kathmandu, Nepal",
  email: "info@langtangtreks.com",
  phone: "+977-9848 7890 00",
  opening_hours: "Open from 9-6PM (Sun-Fri)",
  // Google doesn't know the address above.
  map_place: "Tarakeshwar Municipality, Kathmandu, Nepal",
};

/** Contact details from the admin's Global Settings. On the live site, anything not set there is left out. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const raw = await apiGetOr<Record<string, unknown>>("/global-settings/public", { tags: ["site-settings"] }, {});
  const text = (key: string) => {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    return isProduction ? undefined : SAMPLE_CONTACT[key];
  };

  return {
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    openingHours: text("opening_hours"),
    mapPlace: text("map_place"),
    socialLinks: Object.entries(SOCIAL_KEYS).flatMap(([key, label]) => {
      const href = text(key);
      return href?.startsWith("https://") ? [{ label, href }] : [];
    }),
  };
}
