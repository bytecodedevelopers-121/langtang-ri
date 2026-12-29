/**
 * What search engines read about the pages without an editor of their own, until other texts are saved under SEO in the admin.
 * Keep the same as the other copy: frontend/src/config/page-seo.ts and admin/src/constants/PAGE_SEO.ts. A test in the admin compares them.
 */
export interface PageText {
  title: string;
  description: string;
}

const company = "Langtang Ri Trekking & Expedition";

export const pageTexts = {
  "/packages": { title: "Packages", description: `Compare guided treks, hikes, tours and safaris by destination, price and length with ${company}.` },
  "/destinations": { title: "Destinations", description: `Choose where to go next: guided treks, tours and expeditions across the Himalayas with ${company}.` },
  "/regions": { title: "Trekking Regions of Nepal", description: `Find a trek by region: Langtang, Everest, Annapurna, Mustang and more, guided by ${company}.` },
  "/blog": { title: "Blogs", description: `Trekking guides, packing advice, permits, seasons and mountain culture from the team at ${company}.` },
  "/contact": { title: "Get In Touch", description: `Ask ${company} about a trek, tour or expedition. Send a message, call, or visit our office in Kathmandu.` },
  "/custom-trip": { title: "Custom Trip", description: "Tell us your dates, group and budget, and we’ll plan a private trek or tour in the Himalayas around you." },
  "/team": { title: "Our Team", description: `Meet the guides, climbing leaders and office staff of ${company} who plan and lead your trip in the Himalayas.` },
  "/testimonials": { title: "Testimonials", description: `Watch and read what travellers say about trekking in Nepal, Tibet and Bhutan with ${company}.` },
  "/company-documents": { title: "Certificates & Documents", description: `The registrations, licences and memberships behind ${company}. Open any document to see it in full.` },
  "/awards": { title: "Awards", description: `Awards and letters of appreciation received by ${company}. Open any award to see it in full.` },
  "/upload-images": { title: "Share Your Trek Album", description: "Trekked with Langtang Ri? Send us your photos and story for our Trekker Gallery." },
} satisfies Record<string, PageText>;

export type FixedPath = keyof typeof pageTexts;

export const destinationText = (name: string): PageText => ({
  title: `${name} Packages`,
  description: `Guided trips in ${name} with ${company}. Compare them by activity, price and length.`,
});

/** The line under the title of a region's page. Other regions get a general one. */
const regionIntros: Record<string, string> = {
  langtang: "Forest trails, Tamang villages and glaciers, in the high Himalayan valley closest to Kathmandu.",
  everest: "Sherpa villages, monasteries and high trails, up to the foot of the highest mountain on Earth.",
  annapurna: "Terraced hills, Gurung villages and mountain views, on trails for a few days or a few weeks.",
  mustang: "Walled villages, caves and old monasteries, in the dry highlands behind the Annapurna range.",
};

export const regionIntro = (slug: string, name: string): string => regionIntros[slug] ?? `Guided trips in the ${name} region of Nepal, planned around you.`;

export const regionText = (slug: string, name: string): PageText => ({
  title: `${name} Region Treks & Tours`,
  description: `${regionIntro(slug, name)} Compare our guided trips by price and length.`,
});
