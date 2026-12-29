import type { PageContent } from "../types/page-content.types";

// The home page's own text, until staff publish theirs. The website and the API each keep a copy:
// frontend/src/features/site-pages/data/home-content.ts and backend/src/modules/site-page/content/home-content.ts.
// `npm test` in `frontend` fails if they differ.
export const homeContent: PageContent = {
  seo: {
    title: "Langtang Ri Trekking & Expedition | Treks and tours in Nepal, Tibet and Bhutan",
    description:
      "Plan a trek or tour in Nepal, Tibet, Bhutan and India with Langtang Ri Trekking: customizable trips, trained guides and fixed departures across the Himalayas.",
  },
  sections: [
    { type: "hero", visible: true, data: { heading: "Where Every Step Earns The View", image: "/images/home/hero-himalaya.webp" } },
    {
      type: "adventures",
      visible: true,
      data: {
        heading: "Popular Adventures",
        intro: "On foot, by bike, on safari or from the air: choose how you want to see the Himalayas, and Langtang Ri will plan the rest around you.",
      },
    },
    {
      type: "destinations",
      visible: true,
      data: {
        heading: "Top Destinations",
        intro:
          "From the majestic Himalayas and serene mountain villages to vibrant cities and sacred heritage sites, Langtang Ri is your gateway to an unforgettable journey with purpose.",
      },
    },
    { type: "weather", visible: true, data: { heading: "Weather Updates" } },
    {
      type: "seasons",
      visible: true,
      data: {
        heading: "Season’s Best Choices",
        intro: "Every season opens different trails. Pick the months you can travel and see the routes that are at their best.",
        image: "/images/home/seasons-mountains.webp",
      },
    },
    {
      type: "benefits",
      visible: true,
      data: {
        items: [
          {
            icon: "ship",
            title: "Luxury Tours & Travel",
            subtitle: "Book With Confidence",
            text: "Clear prices, clear inclusions and one person to talk to from your first question to your flight home.",
          },
          {
            icon: "plane",
            title: "Flights & Transfers",
            subtitle: "Stress-free Experience",
            text: "Airport pickups, mountain flights and permits are arranged for you, so you only have to think about the trail.",
          },
          {
            icon: "bus",
            title: "Overland Journeys",
            subtitle: "Flexible Tour Options",
            text: "Add days, change the route or travel privately. Every itinerary can be shaped around your group.",
          },
        ],
      },
    },
    { type: "departures", visible: true, data: { heading: "Fixed Departures" } },
    {
      type: "about",
      visible: true,
      data: {
        heading: "About Us",
        text: "Since 1991, we have been designing fully customizable trekking and tour packages tailored to our clients’ interests, preferences, and travel needs. With decades of experience in the tourism industry, we specialize in creating memorable travel experiences across Nepal, Bhutan, Tibet, and India, combining adventure, cultural exploration, and natural beauty.\n\nBorn from a deep love for the Himalayas, Langtang Ri Trekking is committed to offering unforgettable journeys through Nepal’s majestic landscapes. As seasoned travel experts, we craft exceptional trekking experiences that immerse you in the breathtaking nature, vibrant culture, and hidden trails of this incredible country.",
        image: "/images/home/about-trekkers.webp",
        imageAlt: "Three trekkers with backpacks crossing a stony riverbed below pine forest",
        badgeNumber: "12",
        badgeLabel: "Years Experience",
        items: [
          { icon: "shovel", title: "100+ Treks Completed", text: "Across the Himalayas" },
          { icon: "person", title: "Trained Guides", text: "Local and experienced" },
          { icon: "handshake", title: "Friendly Environment", text: "Small, welcoming groups" },
        ],
        buttonLabel: "Know More",
        buttonLink: "/about",
      },
    },
    {
      type: "albums",
      visible: true,
      data: {
        heading: "Images from the Trek",
        intro: "Explore curated photo albums shared by our trekkers across the Himalayas. Click any album to view all expedition photos and stories.",
      },
    },
    {
      type: "testimonials",
      visible: true,
      data: { heading: "Testimonials", intro: "What travellers say after coming home from the mountains with Langtang Ri." },
    },
    {
      type: "associations",
      visible: true,
      data: {
        heading: "We are associated with",
        items: [
          { name: "Government of Nepal", image: "/images/logos/nepal-government.webp", link: "", footer: "yes" },
          { name: "Nepal Mountaineering Association", image: "/images/logos/nma.webp", link: "", footer: "yes" },
          { name: "Nepal Tourism Board", image: "/images/logos/ntb.webp", link: "", footer: "yes" },
          { name: "Trekking Agencies’ Association of Nepal", image: "/images/logos/taan.webp", link: "", footer: "yes" },
          { name: "Tripadvisor", image: "/images/logos/tripadvisor.webp", link: "", footer: "yes" },
          { name: "Lonely Planet", image: "/images/logos/lonely-planet.webp", link: "", footer: "no" },
          { name: "Pacific Asia Travel Association, Nepal Chapter", image: "/images/logos/pata.webp", link: "", footer: "no" },
        ],
      },
    },
    {
      type: "blogs",
      visible: true,
      data: {
        heading: "Travel Trips & Blogs",
        intro: "Route notes, packing advice and stories from the trail, written by the people who walk it.",
        buttonLabel: "View All Blogs & Articles",
      },
    },
    {
      type: "faq",
      visible: true,
      data: {
        heading: "Frequently Asked Questions",
        intro: "The questions we hear most before a first trek. If yours isn’t here, ask us and a guide will answer.",
        items: [
          {
            question: "What is the best season for trekking in Nepal?",
            answer:
              "The most popular trekking seasons are spring (March–May) and autumn (September–November), offering clear skies, pleasant temperatures, and stunning mountain views.",
          },
          {
            question: "Do I need previous trekking experience?",
            answer:
              "Not for most routes. Shorter treks such as Ghorepani Poon Hill suit first-timers. Longer or higher routes are easier if you have done some multi-day walking before.",
          },
          {
            question: "What permits are required for trekking in Nepal?",
            answer:
              "It depends on the route. Most treks need a national park or conservation area permit, and restricted areas such as Upper Mustang need a special permit. Ask us which ones apply to your trek.",
          },
          {
            question: "How fit do I need to be for a trek?",
            answer:
              "You should be comfortable walking for five to seven hours a day with breaks. Regular walking, stair climbing or cycling in the two months before your trip makes a big difference.",
          },
          {
            question: "What is included in the trekking package?",
            answer:
              "It varies by trip. Each package lists what is included and what is not, so check the details for the trek you are interested in or ask us before you book.",
          },
          {
            question: "Is it safe to trek in Nepal?",
            answer:
              "Thousands of people trek here safely every year. The main risks are altitude and weather, so choose a route with time to acclimatize, trek with a guide, and take insurance that covers high-altitude evacuation.",
          },
        ],
      },
    },
    {
      type: "cta",
      visible: true,
      data: {
        heading: "Your Route Is Waiting To Be Stamped.",
        image: "/images/home/cta-sunset.webp",
        buttonLabel: "View All Packages",
        buttonLink: "/packages",
        secondButtonLabel: "Contact Us",
        secondButtonLink: "/contact",
      },
    },
  ],
};
