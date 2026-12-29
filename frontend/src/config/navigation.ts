import { routes } from "./routes";

export interface NavLink {
  label: string;
  href: string;
  isExternal?: boolean;
  children?: NavLink[];
}

/** Used until menu items are added to "main_menu" in the admin. */
export const defaultNavigation: NavLink[] = [
  {
    label: "Our Story",
    href: routes.about,
    children: [
      { label: "About Us", href: routes.about },
      { label: "About Managing Director", href: routes.managingDirector },
      { label: "Our Team", href: routes.team },
      { label: "Certificates & Documents", href: routes.companyDocuments },
      { label: "Awards", href: routes.awards },
      { label: "Testimonials", href: routes.testimonials },
      { label: "Images from the Trek", href: "/#albums" },
    ],
  },
  {
    label: "Regions",
    href: routes.regions,
    children: [
      { label: "Langtang", href: routes.region("langtang") },
      { label: "Everest", href: routes.region("everest") },
      { label: "Annapurna", href: routes.region("annapurna") },
      { label: "Mustang", href: routes.region("mustang") },
    ],
  },
  {
    label: "Experiences",
    href: routes.experiences,
    children: [
      { label: "All Packages", href: routes.packages },
      { label: "Popular Adventures", href: "/#adventures" },
      { label: "Season's Best Choices", href: "/#seasons" },
      { label: "Fixed Departures", href: "/#departures" },
    ],
  },
  {
    label: "Travel Guide",
    href: routes.blog,
    children: [
      { label: "Weather Updates", href: "/#weather" },
      { label: "Permits & Costs", href: routes.permits },
      { label: "Travel Insurance", href: routes.travelInsurance },
      { label: "Exclusive Vehicles", href: routes.exclusiveVehicles },
      { label: "Trips & Blogs", href: routes.blog },
      { label: "FAQs", href: "/#faq" },
    ],
  },
  { label: "Get in Touch", href: routes.contact },
  { label: "Search", href: routes.search },
];
