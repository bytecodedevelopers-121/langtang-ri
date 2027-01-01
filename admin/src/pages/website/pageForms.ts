import { PATHS } from "@/constants/PATHS";

interface FieldBase {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
}
export type SimpleField = FieldBase &
  ({ kind: "text"; max: number } | { kind: "textarea"; max: number; rows: number } | { kind: "richtext" } | { kind: "image"; isLogo?: boolean } | { kind: "link" } | { kind: "choice"; options: { value: string; label: string }[] });

export type ItemsField = FieldBase & {
  kind: "items";
  /** What one of them is called, e.g. "question". */
  one: string;
  min: number;
  max: number;
  /** The field shown while an item is closed. */
  titleField: string;
  fields: SimpleField[];
};
export type Field = SimpleField | ItemsField;

export interface SectionForm {
  label: string;
  /** Where the list in this section comes from, when it isn't written here. */
  source?: { text: string; label: string; path: string; permission: string };
  note?: string;
  fields: Field[];
}

export interface PageForm {
  /** These stay in place and can't be hidden. */
  fixed: string[];
  sections: Record<string, SectionForm>;
}

const heading: SimpleField = { kind: "text", name: "heading", label: "Heading", max: 90 };
const intro: SimpleField = { kind: "textarea", name: "intro", label: "Text under the heading", max: 400, rows: 4, optional: true };
/** The banner of every page but the home page. */
const banner: SectionForm = {
  label: "Top of the page",
  fields: [{ kind: "text", name: "heading", label: "Heading", max: 60 }, intro, { kind: "image", name: "image", label: "Background photo", hint: "Wide photo, at least 1920 × 550. Keep the left side calm: the heading sits there." }],
};
const alt = (name: string, label = "What the photo shows"): SimpleField => ({ kind: "text", name, label, max: 200, optional: true, hint: "Read out to people who can't see it, and used by Google." });
const points = (label: string, one: string): Field => ({
  kind: "items", name: "items", label, one, min: 1, max: 6, titleField: "title",
  fields: [
    {
      kind: "choice", name: "icon", label: "Picture",
      options: [
        { value: "mission", label: "Target" }, { value: "vision", label: "Eye" }, { value: "values", label: "Tag" },
        { value: "boot", label: "Boot" }, { value: "person", label: "Person" }, { value: "leaf", label: "Leaf" },
      ],
    },
    { kind: "text", name: "title", label: "Title", max: 60 },
    { kind: "textarea", name: "text", label: "Text", max: 200, rows: 3 },
  ],
});

const notes = (name: string, label: string, one: string): Field => ({
  kind: "items", name, label, one, min: 1, max: 12, titleField: "label",
  fields: [{ kind: "text", name: "label", label: "Title", max: 60 }, { kind: "textarea", name: "text", label: "Text", max: 500, rows: 4 }],
});
const usd = (name: string, season: string): SimpleField => ({ kind: "text", name, label: `Fee in ${season} (US$)`, max: 6 });
const npr = (name: string, people: string): SimpleField => ({ kind: "text", name, label: `${people} (NPR)`, max: 30 });
const morePhotos = (name: string, label: string): SimpleField => ({ kind: "image", name, label, optional: true, hint: "At least 620 × 520." });

/** The forms of the page editor. The limits match the schemas in backend/src/modules/site-page/content. */
export const pageForms: Record<string, PageForm> = {
  home: {
    fixed: ["hero", "cta"],
    sections: {
      hero: {
        label: "Top of the page",
        note: "The map's pins come from each package's map location.",
        fields: [
          { kind: "text", name: "heading", label: "Heading", max: 60 },
          { kind: "image", name: "image", label: "Background photo", hint: "Wide photo, at least 1920 × 1080. Keep the lower left calm: the heading sits there." },
        ],
      },
      adventures: { label: "Popular adventures", source: { text: "The cards come from", label: "Activities", path: PATHS.ACTIVITIES, permission: "read:activity" }, fields: [heading, intro] },
      destinations: { label: "Top destinations", source: { text: "The cards come from", label: "Destinations", path: PATHS.DESTINATIONS, permission: "read:destination" }, fields: [heading, intro] },
      weather: {
        label: "Weather",
        note: "The weather updates by itself. Places ticked “Show on the home page” in a package's Weather tab come first, followed by a changing choice of other places.",
        source: { text: "The first places come from", label: "Packages", path: PATHS.PACKAGES, permission: "read:package" },
        fields: [heading],
      },
      seasons: {
        label: "Season's best",
        source: { text: "The cards are the packages marked as featured in", label: "Packages", path: PATHS.PACKAGES, permission: "read:package" },
        fields: [heading, intro, { kind: "image", name: "image", label: "Background photo", hint: "Wide and light photo, at least 1920 × 620." }],
      },
      benefits: {
        label: "Why travel with us",
        fields: [
          {
            kind: "items", name: "items", label: "Reasons", one: "reason", min: 1, max: 6, titleField: "title",
            fields: [
              { kind: "choice", name: "icon", label: "Picture", options: [{ value: "ship", label: "Ship" }, { value: "plane", label: "Plane" }, { value: "bus", label: "Bus" }] },
              { kind: "text", name: "title", label: "Title", max: 60 },
              { kind: "text", name: "subtitle", label: "Line under the title", max: 60, optional: true },
              { kind: "textarea", name: "text", label: "Text", max: 240, rows: 3 },
            ],
          },
        ],
      },
      departures: { label: "Fixed departures", source: { text: "The dates come from each package in", label: "Packages", path: PATHS.PACKAGES, permission: "read:package" }, fields: [heading] },
      about: {
        label: "About us",
        fields: [
          heading,
          { kind: "richtext", name: "text", label: "Text" },
          { kind: "image", name: "image", label: "Photo", hint: "Upright photo, at least 1000 × 1400." },
          alt("imageAlt"),
          { kind: "text", name: "badgeNumber", label: "Number on the photo", max: 6, optional: true, hint: "Leave empty to hide the badge." },
          { kind: "text", name: "badgeLabel", label: "Words under the number", max: 40, optional: true },
          {
            kind: "items", name: "items", label: "Highlights", one: "highlight", min: 0, max: 3, titleField: "title",
            fields: [
              { kind: "choice", name: "icon", label: "Picture", options: [{ value: "shovel", label: "Shovel" }, { value: "person", label: "Person" }, { value: "handshake", label: "Handshake" }] },
              { kind: "text", name: "title", label: "Title", max: 60 },
              { kind: "text", name: "text", label: "Text", max: 80, optional: true },
            ],
          },
          { kind: "text", name: "buttonLabel", label: "Button", max: 40 },
          { kind: "link", name: "buttonLink", label: "The button opens" },
        ],
      },
      albums: { label: "Photo albums", source: { text: "The albums come from", label: "Trek Albums", path: PATHS.TREK_ALBUMS, permission: "read:album" }, fields: [heading, intro] },
      testimonials: { label: "Testimonials", source: { text: "The quotes come from", label: "Testimonials", path: PATHS.TESTIMONIALS, permission: "read:testimonial" }, fields: [heading, intro] },
      associations: {
        label: "Associations",
        note: "Show only organisations you belong to, or that let you use their logo. The footer uses this list on every page, even while this section is hidden.",
        fields: [
          heading,
          {
            kind: "items", name: "items", label: "Logos", one: "logo", min: 0, max: 20, titleField: "name",
            fields: [
              { kind: "text", name: "name", label: "Organisation", max: 100, hint: "Read out to people who can't see the logo." },
              { kind: "image", name: "image", label: "Logo", isLogo: true, hint: "A PNG or WebP with a see-through background, at least 200 pixels high, without empty space around it." },
              { kind: "link", name: "link", label: "The logo opens", optional: true },
              { kind: "choice", name: "footer", label: "Show in the footer too", options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] },
            ],
          },
        ],
      },
      blogs: {
        label: "Blog posts",
        source: { text: "The newest posts come from", label: "Blogs", path: PATHS.BLOGS, permission: "read:blog" },
        fields: [heading, intro, { kind: "text", name: "buttonLabel", label: "Button", max: 40 }],
      },
      faq: {
        label: "Questions & answers",
        note: "Google may show these in its results, so keep the answers true and up to date.",
        fields: [
          heading,
          intro,
          {
            kind: "items", name: "items", label: "Questions", one: "question", min: 1, max: 30, titleField: "question",
            fields: [
              { kind: "text", name: "question", label: "Question", max: 200 },
              { kind: "richtext", name: "answer", label: "Answer" },
            ],
          },
        ],
      },
      cta: {
        label: "Closing banner",
        fields: [
          heading,
          { kind: "image", name: "image", label: "Background photo", hint: "Wide photo, at least 1920 × 700. The words sit in the middle." },
          { kind: "text", name: "buttonLabel", label: "First button", max: 40 },
          { kind: "link", name: "buttonLink", label: "The first button opens" },
          { kind: "text", name: "secondButtonLabel", label: "Second button", max: 40 },
          { kind: "link", name: "secondButtonLink", label: "The second button opens" },
        ],
      },
    },
  },
  about: {
    fixed: ["hero"],
    sections: {
      hero: banner,
      story: {
        label: "Our story",
        fields: [
          heading,
          { kind: "richtext", name: "text", label: "Text" },
          { kind: "image", name: "image", label: "Photo at the top left", hint: "At least 500 × 420." },
          alt("imageAlt", "What the top left photo shows"),
          { kind: "image", name: "image2", label: "Photo at the bottom left", hint: "At least 500 × 420." },
          alt("image2Alt", "What the bottom left photo shows"),
          { kind: "image", name: "image3", label: "Tall photo on the right", hint: "Upright photo, at least 600 × 860." },
          alt("image3Alt", "What the tall photo shows"),
        ],
      },
      principles: { label: "Mission, vision & values", fields: [points("Principles", "principle")] },
      timeline: {
        label: "Timeline",
        note: "What the company has done over the years, oldest first. Visitors don't see this section until it has a milestone.",
        fields: [
          heading,
          intro,
          {
            kind: "items", name: "items", label: "Milestones", one: "milestone", min: 0, max: 30, titleField: "year",
            fields: [
              { kind: "text", name: "year", label: "Year", max: 20 },
              { kind: "textarea", name: "text", label: "What happened", max: 400, rows: 4 },
              { kind: "image", name: "image", label: "Photo", hint: "Wide photo, at least 840 × 420." },
            ],
          },
        ],
      },
      moments: {
        label: "Gathering moments",
        fields: [heading, intro, { kind: "image", name: "image", label: "Background photo", hint: "Wide photo, at least 1920 × 800. It is darkened, so that the words stand out." }, points("Highlights", "highlight")],
      },
    },
  },
  "managing-director": {
    fixed: ["hero", "profile"],
    sections: {
      hero: banner,
      profile: {
        label: "Profile",
        fields: [
          { kind: "text", name: "heading", label: "Name", max: 90 },
          { kind: "richtext", name: "text", label: "Text" },
          { kind: "image", name: "image", label: "Portrait", hint: "Upright photo, at least 850 × 960, with the face in the upper half." },
          alt("imageAlt"),
        ],
      },
    },
  },
  "permits-and-costs": {
    fixed: ["hero"],
    sections: {
      hero: banner,
      parks: {
        label: "National parks",
        fields: [
          heading,
          intro,
          {
            kind: "items", name: "items", label: "Parks & conservation areas", one: "park", min: 1, max: 20, titleField: "name",
            fields: [
              { kind: "text", name: "name", label: "Name", max: 100 },
              { kind: "text", name: "location", label: "Where it is", max: 100 },
              { kind: "textarea", name: "description", label: "Description", max: 500, rows: 5 },
              { kind: "choice", name: "guide", label: "Guide", options: [{ value: "required", label: "Guide required" }, { value: "optional", label: "Open to solo trekkers" }] },
              { kind: "textarea", name: "permits", label: "Permits and fees", max: 3000, rows: 5, hint: "One per line, like “TIMS Card: NPR 2,000”." },
              { kind: "textarea", name: "bestSeasons", label: "Best seasons", max: 200, rows: 3 },
              { kind: "text", name: "heritageSites", label: "Heritage sites", max: 200, optional: true },
            ],
          },
        ],
      },
      peaks: {
        label: "Trekking peaks",
        fields: [
          { ...heading, hint: "If it says how many peaks there are, keep that in step with the list." },
          intro,
          {
            kind: "items", name: "items", label: "Peaks", one: "peak", min: 1, max: 50, titleField: "name",
            fields: [
              { kind: "text", name: "name", label: "Name", max: 60 },
              { kind: "text", name: "height", label: "Height (metres)", max: 6 },
              { kind: "text", name: "range", label: "Mountain range", max: 60 },
              usd("spring", "spring"), usd("autumn", "autumn"), usd("winter", "winter"), usd("summer", "summer"),
            ],
          },
          { kind: "text", name: "processHeading", label: "Second heading", max: 90 },
          notes("process", "How to get a climbing permit", "step"),
        ],
      },
      restricted: {
        label: "Restricted areas",
        fields: [
          heading,
          intro,
          {
            kind: "items", name: "items", label: "Areas", one: "area", min: 1, max: 20, titleField: "name",
            fields: [
              { kind: "text", name: "name", label: "Name", max: 60 },
              { kind: "text", name: "tagline", label: "Line above the name", max: 60, optional: true },
              { kind: "image", name: "image", label: "Photo", hint: "Wide photo, at least 630 × 410." },
              { kind: "text", name: "fee", label: "Fee", max: 40, hint: "For example USD 50 / day." },
              { kind: "text", name: "feeNote", label: "Note under the fee", max: 120, optional: true },
            ],
          },
        ],
      },
      heritage: {
        label: "Heritage sites",
        fields: [
          heading,
          intro,
          {
            kind: "items", name: "items", label: "Photo cards", one: "card", min: 1, max: 9, titleField: "name",
            fields: [
              { kind: "text", name: "name", label: "Name", max: 60 },
              { kind: "textarea", name: "text", label: "Text", max: 200, rows: 3 },
              { kind: "image", name: "image", label: "Photo", hint: "Upright photo, at least 850 × 920. The words sit at the bottom." },
            ],
          },
          {
            kind: "items", name: "fees", label: "Entry fees", one: "site", min: 1, max: 40, titleField: "name",
            fields: [{ kind: "text", name: "name", label: "Site", max: 60 }, npr("foreign", "Foreign nationals"), npr("saarc", "SAARC nationals"), npr("chinese", "Chinese nationals")],
          },
        ],
      },
      tips: { label: "Practical tips", fields: [heading, notes("items", "Tips", "tip"), { kind: "richtext", name: "text", label: "Text under the tips" }] },
    },
  },
  "exclusive-vehicles": {
    fixed: ["hero", "fleet"],
    sections: {
      hero: banner,
      fleet: {
        label: "Vehicles",
        fields: [
          {
            kind: "items", name: "items", label: "Vehicles", one: "vehicle", min: 1, max: 12, titleField: "title",
            fields: [
              { kind: "text", name: "title", label: "Heading", max: 80 },
              { kind: "richtext", name: "description", label: "Description" },
              { kind: "image", name: "image", label: "Large photo", hint: "Wide photo of your own vehicle, at least 1950 × 880." },
              morePhotos("image2", "Second photo"), morePhotos("image3", "Third photo"), morePhotos("image4", "Fourth photo"),
              { kind: "text", name: "featuresHeading", label: "Heading above the features", max: 80 },
              { kind: "textarea", name: "features", label: "Features", max: 3000, rows: 8, hint: "One per line, like “Large Windows: Perfect for sightseeing.”" },
              { kind: "textarea", name: "closing", label: "Text under the features", max: 600, rows: 4, optional: true },
            ],
          },
        ],
      },
    },
  },
};

/** Not a section of the page, but edited the same way. */
export const SEO = "seo";
export const seoForm: SectionForm = {
  label: "Google & browser tab",
  note: "What people see in Google's results and on the browser tab.",
  fields: [
    { kind: "text", name: "title", label: "Title", max: 120, hint: "Google shows about the first 60 characters. “| Langtang Ri” is added by itself on every page but the home page." },
    { kind: "textarea", name: "description", label: "Description", max: 320, rows: 4, hint: "One or two sentences. Google shows about 155 characters." },
  ],
};
