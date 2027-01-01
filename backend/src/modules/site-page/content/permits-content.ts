import type { PageContent } from "../types/page-content.types";

/**
 * Where staff start from, kept in two copies like home-content.ts. The live site has no such page until they publish it.
 * From the design, still to be confirmed by the company. TIMS, Upper Mustang, Upper Dolpo, Tsum Valley, Patan and
 * Bhaktapur were corrected from the Nepal Tourism Board's tables in December 2026 (ntb.gov.np/plan-your-trip and
 * trade.ntb.gov.np/travel-essentials), Nar Phu from trekking agencies, and Sagarmatha's fees made the same in both places.
 */
export const permitsContent: PageContent = {
  seo: {
    title: "Permits & Costs",
    description: "The permits you need to trek and climb in Nepal and what they cost: national parks, trekking peaks, restricted areas and heritage sites.",
  },
  sections: [
    {
      type: "hero",
      visible: true,
      data: {
        heading: "Permits & Costs",
        intro: "Nepal’s national parks and conservation areas are gateways to some of the world’s most stunning trekking routes.",
        image: "/images/permits/hero.webp",
      },
    },
    {
      type: "parks",
      visible: true,
      data: {
        heading: "Key National Parks & Conservation Areas",
        intro: "Every protected area has its own entry permit, and some need a second one. These are the permits for two of Nepal’s best-loved trekking regions.",
        items: [
          {
            name: "Sagarmatha National Park (Everest Region)",
            location: "Khumbu Himal, Solukhumbu, Nepal",
            description: "Home to Mount Everest (8,848m), the park features high-altitude trails like the Everest Base Camp (EBC) trek, Gokyo Lakes, and Three Passes. Expect alpine meadows, Sherpa villages, and monasteries like Tengboche.",
            guide: "optional",
            permits: "Sagarmatha National Park Entry: NPR 3,000 (~USD 22) foreign · NPR 1,500 SAARC\nTIMS Card: NPR 2,000 (solo) · NPR 1,000 (group)\nKhumbu Pasang Lhamu Local Fee: NPR 2,000 (~USD 15)",
            bestSeasons: "Spring (March–May) and Autumn (September–November) for clear skies and stable weather.",
            heritageSites: "Tengboche Monastery and Namche Bazaar.",
          },
          {
            name: "Annapurna Conservation Area",
            location: "Annapurna Himal, Central Nepal",
            description: "Diverse routes like Annapurna Circuit, Annapurna Base Camp (ABC), and Poon Hill. Features lush forests, terraced fields, and peaks like Annapurna I (8,091m).",
            guide: "required",
            permits: "Annapurna Conservation Area (ACAP): NPR 3,000 (~USD 22) foreign · NPR 1,500 SAARC\nTIMS Card: NPR 2,000 (solo) · NPR 1,000 (group)",
            bestSeasons: "Spring (March–May) and Autumn (September–November) for clear skies and stable weather.",
            heritageSites: "",
          },
        ],
      },
    },
    {
      type: "peaks",
      visible: true,
      data: {
        heading: "Climbing in Nepal: 27 NMA Trekking Peaks",
        intro: "Permits for these peaks are issued by the Nepal Mountaineering Association, and the fee depends on the season you climb in.",
        items: [
          { name: "Chulu East", height: "6584", range: "Damodar", spring: "500", autumn: "250", winter: "200", summer: "200" },
          { name: "Chulu West", height: "6419", range: "Damodar", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Ghanja-la Chuli (Naya Kanga)", height: "5863", range: "Langtang Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Hiun Chuli", height: "6434", range: "Annapurna", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Imja Tse (Island Peak)", height: "6165", range: "Khumbu Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Khongma Tse (Mehra Peak)", height: "5849", range: "Khumbu Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Kusum Kanguru", height: "6360", range: "Khumbu Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Kwangde", height: "6086", range: "Rolwaling Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Lobuje East", height: "6119", range: "Khumbu Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mera Peak", height: "6470", range: "Khumbu Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. ABI", height: "6043", range: "Mahalangur", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Bokta", height: "6114", range: "Kanchenjunga", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Chekigo", height: "6121", range: "Gaurishankar", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Chola Tse", height: "6440", range: "Khumbu", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Kyazo Ri", height: "6186", range: "Mahalangur", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Langsisa Ri", height: "6412", range: "Jugal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Larkya Peak", height: "6416", range: "Manaslu", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Lobuje West", height: "6135", range: "Khumbu Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Nirekha", height: "6159", range: "Mahalangur", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Ombigaichen", height: "6340", range: "Mahalangur", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Phari Lapcha", height: "6017", range: "Mahalangur", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Mt. Yubra Himal", height: "6048", range: "Langtang Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Paldor Peak", height: "5903", range: "Ganesh Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Pharchamo", height: "6279", range: "Rolwaling Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Pisang Peak", height: "6091", range: "Damodar", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Ramdong Go", height: "5900", range: "Rolwaling Himal", spring: "350", autumn: "175", winter: "175", summer: "175" },
          { name: "Singu Chuli (Fluted Peak)", height: "6501", range: "Annapurna Himal", spring: "500", autumn: "250", winter: "200", summer: "200" },
        ],
        processHeading: "Climbing Permit Process",
        process: [
          { label: "Issuing Authority", text: "Nepal Mountaineering Association (NMA)." },
          {
            label: "Requirements",
            text: "Permits must be obtained through a registered trekking agency. Climbers need a valid passport, visa, and climbing itinerary. A liaison officer may be required for certain peaks.",
          },
          { label: "Additional Costs", text: "Garbage deposit (USD 250–500, refundable), guide fees, and equipment costs." },
          { label: "Group Discounts", text: "Permit costs may be lower for groups (e.g., USD 350 for 1–4 climbers, additional fees for larger groups)." },
        ],
      },
    },
    {
      type: "restricted",
      visible: true,
      data: {
        heading: "Restricted Areas and Permits",
        intro: "Nepal has several restricted trekking and climbing areas requiring special permits due to their ecological sensitivity or proximity to borders. Examples include:",
        items: [
          {
            name: "Upper Mustang",
            tagline: "Trans-Himalayan Kingdom",
            image: "/images/permits/upper-mustang.webp",
            fee: "USD 50 / day",
            feeNote: "Per person",
          },
          { name: "Upper Dolpo", tagline: "Far-West High Plateau", image: "/images/permits/upper-dolpo.webp", fee: "USD 50 / day", feeNote: "Per person" },
          {
            name: "Nar Phu Valley",
            tagline: "Northern Annapurna",
            image: "/images/permits/nar-phu.webp",
            fee: "USD 100 / week",
            feeNote: "Sep–Nov, then USD 15/day. USD 75 / week from Dec to Aug",
          },
          {
            name: "Tsum Valley",
            tagline: "Sacred Manaslu Side Valley",
            image: "/images/permits/tsum-valley.webp",
            fee: "USD 40 / week",
            feeNote: "Sep–Nov, then USD 7/day. USD 30 / week from Dec to Aug",
          },
        ],
      },
    },
    {
      type: "heritage",
      visible: true,
      data: {
        heading: "UNESCO World Heritage Sites in Mountain Regions",
        intro: "Nepal’s mountain regions are dotted with cultural and natural heritage sites.",
        items: [
          {
            name: "Kathmandu Valley",
            text: "Includes Patan Durbar Square and Bhaktapur, often starting points for treks.",
            image: "/images/permits/swayambhunath.webp",
          },
          { name: "Lumbini", text: "Birthplace of Buddha, accessible en route to western treks.", image: "/images/permits/lumbini.webp" },
          { name: "Chitwan National Park", text: "A lowland complement to mountain adventures, known for wildlife.", image: "/images/permits/chitwan.webp" },
        ],
        fees: [
          { name: "Kathmandu Durbar Square", foreign: "1,000", saarc: "500", chinese: "1,000" },
          { name: "Patan Durbar Square", foreign: "1,000", saarc: "500", chinese: "500" },
          { name: "Bhaktapur Durbar Square", foreign: "1,800", saarc: "500", chinese: "500" },
          { name: "Swayambhunath Stupa", foreign: "200", saarc: "50", chinese: "200" },
          { name: "Boudhanath Stupa", foreign: "400", saarc: "100", chinese: "400" },
          { name: "Pashupatinath Temple", foreign: "1,000", saarc: "1,000", chinese: "1,000" },
          { name: "Changu Narayan Temple", foreign: "300", saarc: "100", chinese: "300" },
          { name: "Lumbini", foreign: "700", saarc: "400", chinese: "700" },
          { name: "Chitwan National Park", foreign: "2,000/day", saarc: "1,000/day", chinese: "2,000/day" },
          { name: "Sagarmatha National Park", foreign: "3,000", saarc: "1,500", chinese: "3,000" },
        ],
      },
    },
    {
      type: "tips",
      visible: true,
      data: {
        heading: "Practical Tips for Trekking and Climbing",
        items: [
          { label: "Guides and Porters", text: "Mandatory for restricted areas and recommended for safety on NMA peaks. Hire through registered agencies." },
          { label: "Acclimatization", text: "Essential for high-altitude treks and climbs to prevent Acute Mountain Sickness (AMS)." },
          { label: "Gear", text: "Bring appropriate clothing (layered for variable weather), trekking poles, and climbing equipment for peaks." },
          {
            label: "Insurance",
            text: "Ensure coverage for the highest point of your trip (up to 6,000m for most treks, higher for many peaks) and emergency evacuation.",
          },
          {
            label: "Weather",
            text: "Spring and Autumn offer the best visibility and stable conditions; Winter is colder but less crowded; Summer (monsoon) is wet and risky.",
          },
        ],
        text: "<p>Nepal’s mountain national parks and restricted areas offer a unique blend of adventure, culture, and natural beauty. Whether you’re trekking to Everest Base Camp, climbing Mera Peak, or exploring the sacred sites of Mustang, proper planning and permits are essential. Use this guide to navigate Nepal’s trekking and climbing opportunities, ensuring a safe and unforgettable experience.</p><p>For more information, <a href=\"/contact\">ask our team</a> or contact the Nepal Tourism Board.</p>",
      },
    },
  ],
};
