import type { PageContent } from "../types/page-content.types";

// The page's own text, until staff publish theirs. Kept in two copies, like home-content.ts.
export const aboutContent: PageContent = {
  seo: {
    title: "About Us",
    description:
      "Meet Langtang Ri Trekking: customizable treks and tours across Nepal, Bhutan, Tibet and India, guided by the people who call the Himalayas home.",
  },
  sections: [
    {
      type: "hero",
      visible: true,
      data: {
        heading: "About Us",
        intro: "Unforgettable travel experiences in the Himalayas, guided by the people who call them home.",
        image: "/images/about/about-hero.webp",
      },
    },
    {
      type: "story",
      visible: true,
      data: {
        heading: "Unforgettable travel experiences",
        text: "<p>Since 1991, we have been designing fully customizable trekking and tour packages tailored to our clients’ interests, preferences, and travel needs. With decades of experience in the tourism industry, we specialize in creating memorable travel experiences across Nepal, Bhutan, Tibet, and India, combining adventure, cultural exploration, and natural beauty.</p><p>Our experienced team is committed to providing personalized services, professional guidance, and carefully planned itineraries to ensure every journey is comfortable, enjoyable, and unforgettable. Whether you are seeking challenging Himalayan treks, cultural tours, spiritual journeys, or scenic holidays, we strive to turn your travel dreams into reality through quality service and responsible tourism.</p><p>At Langtang Ri, we believe in more than just travel—we believe in creating memories that last a lifetime. Whether you’re seeking the thrill of trekking in the rugged terrains, exploring vibrant local cultures, or simply basking in the serene beauty of the mountains, we are here to turn your dreams into reality. Join us and discover the timeless allure of the Himalayas through the eyes of those who call it home.</p>",
        image: "/images/about/trekker-valley.webp",
        imageAlt: "Trekker with a large backpack below snowy peaks",
        image2: "/images/about/trekker-hillside.webp",
        image2Alt: "Hiker climbing a green hillside towards pine trees",
        image3: "/images/about/trekker-moorland.webp",
        image3Alt: "Hiker in a blue jacket crossing open grassland",
      },
    },
    {
      type: "principles",
      visible: true,
      data: {
        items: [
          { icon: "mission", title: "Mission", text: "To give anyone, from any corner of the world, the best possible travel experience." },
          { icon: "vision", title: "Vision", text: "Himalayan journeys that visitors remember and mountain communities benefit from." },
          { icon: "values", title: "Values", text: "Safety first, honest advice, and respect for the people and places we visit." },
        ],
      },
    },
    {
      type: "timeline",
      visible: true,
      data: {
        heading: "Our Journey",
        intro:
          "We offer personalized, expert-guided adventures through the majestic Himalayas. Our focus on safety, local knowledge, and sustainable travel ensures a unique and responsible journey.",
        // Only the company knows its real milestones. The section stays off the live site until staff add them.
        items: [],
      },
    },
    {
      type: "moments",
      visible: true,
      data: {
        heading: "Gathering moments",
        intro: "The summit is one photo. The tea houses, the people and the quiet mornings are what you take home, and we plan every trip to leave room for them.",
        image: "/images/about/snowfield.webp",
        items: [
          { icon: "boot", title: "Tailored Experiences", text: "Customized trips that match your adventure style, from trekking to cultural exploration." },
          { icon: "person", title: "Local Expertise", text: "Our team’s deep knowledge of the region ensures an authentic and enriching journey." },
          { icon: "leaf", title: "Eco-Friendly Focus", text: "We promote sustainable travel, preserving the environment and uplifting local communities." },
        ],
      },
    },
  ],
};
