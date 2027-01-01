import type { PackageDetails, RouteStop, Stay } from "../types/package-details.types";

const photos = [
  { src: "/images/package-details/sample-stay.webp", caption: "Lodge Exterior" },
  { src: "/images/home/trek-forest-trail.webp", caption: "On the Trail" },
  { src: "/images/home/trek-ridge-walk.webp", caption: "Ridge Viewpoint" },
];

const stay = (name: string, walk: string, description: string, highlights: string[]): Stay => ({
  name,
  walk,
  description,
  highlights,
  photos,
  amenities: ["Wi-Fi", "Hot Shower", "Hearth"],
});

const stops: RouteStop[] = [
  { name: "Kathmandu", altitude: 1400, day: 1, x: 115, y: 407, label: "below", stay: stay("Kathmandu Hotel", "", "A 3-star hotel near Thamel, with your welcome dinner and trip briefing close by.", ["Private airport pickup", "Welcome dinner", "Trip briefing with your guide"]) },
  { name: "Phakding", altitude: 2610, day: 2, x: 253, y: 308, label: "above", stay: stay("Riverside Tea House", "3–4 hrs", "A family tea house beside the Dudh Koshi, a gentle first walk from Lukla.", ["Mountain flight to Lukla", "Walk through Sherpa villages", "First night on the trail"]) },
  { name: "Namche Bazaar", altitude: 3440, day: 4, x: 401, y: 236, label: "above", stay: stay("Panorama Alpine Hostel", "5–6 hrs • +610m", "Timber-lined twin rooms overlooking Kongde Ri ridge, right after crossing the Dudh Koshi bridges.", ["Cross the Hillary Suspension Bridge over Dudh Koshi", "First view of Mt. Everest & Lhotse from Top Danda", "Heated twin rooms & warm Sherpa bakery dinner"]) },
  { name: "Thame", altitude: 3800, day: 5, x: 531, y: 159, label: "below", stay: stay("Thame Valley Lodge", "5–5.5 hrs • +360m", "A quiet lodge below the monastery, away from the busier Everest trail.", ["Thame Monastery", "Views of Thamserku", "A quieter side valley"]) },
  { name: "Khumjung", altitude: 3790, day: 6, x: 668, y: 205, label: "above", stay: stay("Khumjung Lodge", "5 hrs", "Stone-walled rooms in a Sherpa village, with Ama Dablam across the valley.", ["Khumjung Valley", "The Hillary school", "Ama Dablam views"]) },
  { name: "Tengboche", altitude: 3860, day: 7, x: 745, y: 242, label: "right", isHighest: true, stay: stay("Monastery View Lodge", "5 hrs • +70m", "The highest night of the trek, beside the monastery and facing Everest.", ["Tengboche Monastery", "Everest, Lhotse and Ama Dablam at sunset", "Evening prayers with the monks"]) },
  { name: "Monjo", altitude: 2835, day: 8, x: 730, y: 359, label: "below", stay: stay("Monjo Guest House", "6–7 hrs", "A garden guest house at the gate of Sagarmatha National Park.", ["Morning at Tengboche", "Pine and rhododendron forest", "A softer night at lower altitude"]) },
  { name: "Lukla", altitude: 2860, day: 9, x: 567, y: 386, label: "below", stay: stay("Lukla Airport Lodge", "4–5 hrs", "A last night in the mountains, a few minutes from the morning flight.", ["Last day of walking", "Farewell with the porters", "Next to the airport"]) },
];

const day = (title: string, description: string, ...facts: string[]) => ({ title, description, facts });
const overview =
  "The Everest Panorama Trek is one of the shortest routes in the majestic Khumbu Region of Nepal to see the top of the world, Mt. Everest (8,848 m). Reaching a maximum altitude of 3,860 m at Tengboche Monastery, it pairs thrilling Lukla mountain flights, Sagarmatha National Park forests, and Sherpa hospitality in Namche Bazaar and Khumjung Valley with lower risk of altitude sickness.";

const DAY = 86_400_000;
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** The design's example package, with departures counted from `today`. */
export function buildSamplePackageDetails(today: Date, days: number, price: number): PackageDetails {
  const first = Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 19);
  return {
    maxAltitude: 3860,
    grade: "Moderate",
    startsAndEnds: "Kathmandu",
    groupSize: "1–10 people",
    facts: { accommodation: "Hotels and tea houses", meals: "All meals on the trek", transport: "Mountain flight", guide: "Licensed trekking guide", permits: "", language: "English" },
    moreFacts: [{ label: "Walking per Day", value: "5–6 hours" }],
    headline: "The essence of Everest without extreme altitude",
    overview,
    highlights: [
      "Mountain flight to and from Lukla (Tenzing-Hillary Airport, 2,846m).",
      "Classic Everest Base Camp trail up to Tengboche Monastery (3,860m).",
      "Views of Everest (8,848m), Lhotse, Ama Dablam, and Thamserku.",
      "Sagarmatha National Park pine and rhododendron trails with wildlife.",
      "Authentic Sherpa culture in Namche Bazaar and Khumjung Valley.",
      "Beginner-friendly Everest route ideal for first-timers and families.",
    ],
    route: {
      viewBox: { x: 62, y: 96, width: 872, height: 468 },
      lines: [
        "M115.125 407.208C126.271 377.619 149.944 378.667 164.707 364.048C178.983 349.985 201.89 355.281 212.059 334.673C219.442 319.496 236.223 311.561 253.282 307.804C278.767 304.536 279.329 273.552 300.009 269.03C320.689 264.507 328.903 277.599 342.691 264.093C356.48 250.588 355.716 239.099 372.635 241.121C389.485 242.099 402.434 247.532 405.501 230.543C407.592 214.669 393.39 206.172 409.406 194.617C425.422 183.061 430.784 176.935 440.534 165.796C452.721 151.873 468.525 160.788 483.079 150.903C497.145 141.575 510.302 158.01 530.842 159.266C550.894 161.08 570.524 188.099 600.046 190.332C625.39 192.843 648.435 200.227 668.139 204.686C690.558 210.539 720.635 221.127 745.14 242.577C762.962 258.176 738.659 279.199 741.51 298.417C744.988 319.166 768.937 332.26 749.509 347.714C730.08 363.168 719.914 368.04 697.912 368.454C675.909 368.869 657.595 385.297 637.126 377.217C616.657 369.137 602.525 353.817 582.748 371.916C562.971 390.016 554.615 390.572 526.209 381.446C499.891 372.181 489.026 390.213 465.353 389.164C441.68 388.116 435.415 380.665 421.907 382.612",
        "M214.983 331.331C263.093 344.917 328.543 343.187 356.6 362.827C380.757 379.054 395.029 388.595 421.906 382.612",
      ],
      stops,
      startAt: 2,
    },
    itineraryIntro: overview,
    itinerary: [
      day("Arrival at TIA, Kathmandu (1,400m)", "Airport welcome and private transfer to your hotel. Explore Thamel, join your welcome dinner and trip briefing.", "Accommodation: 3-Star Hotel", "Max. Altitude: 1,400m"),
      day("Kathmandu to Lukla flight (2,860m) & trek to Phakding (2,610m)", "40-minute scenic mountain flight to Lukla, followed by a gentle 3–4 hour trek (8 km) through Sherpa villages to Phakding.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 2,860m"),
      day("Trek to Namche Bazaar (3,440m) · 5–6 hrs", "Cross the Hillary Suspension Bridge, enter Sagarmatha National Park and climb to the Sherpa capital.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 3,440m"),
      day("Acclimatization Day in Namche Bazaar (3,440m)", "A short climb to a viewpoint for Everest and Lhotse, then an easy afternoon in the bazaar.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 3,440m"),
      day("Trek to Thame (3,800m) · 5–5.5 hrs", "Leave the main trail for a quiet valley and one of the region’s oldest monasteries.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 3,800m"),
      day("Trek to Khumjung (3,790m) · 5 hrs", "Walk to the stone villages below Khumbila, with Ama Dablam across the valley.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 3,790m"),
      day("Trek to Tengboche Monastery (3,860m)", "Climb through rhododendron forest to the monastery, facing Everest, Lhotse and Ama Dablam.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 3,860m"),
      day("Explore Tengboche, return to Monjo (2,835m) · 6–7 hrs", "Morning at the monastery, then a long descent back through Namche.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 3,860m"),
      day("Back to Lukla (2,860m) · 4–5 hrs", "The last day of walking, and a farewell dinner with your guide and porters.", "Accommodation: Local Tea House", "Meals: B, L, D", "Max. Altitude: 2,860m"),
      day("Flight to Kathmandu (1,400m)", "Morning flight back to Kathmandu, with the afternoon free for sightseeing or shopping.", "Accommodation: 3-Star Hotel", "Meals: B", "Max. Altitude: 1,400m"),
      day("Departure from Nepal", "Private transfer to the airport for your flight home.", "Meals: B"),
    ],
    glance: ([
      ["Airport to Kathmandu hotel", "6 km drive", "30 min", 1400, 1400],
      ["Lukla to Phakding", "8 km", "3–4 hrs", 2860, 2610],
      ["Phakding to Namche Bazaar", "11 km", "5–6 hrs", 3440, 3440],
      ["Around Namche Bazaar", "4 km", "3 hrs", 3440, 3440],
      ["Namche Bazaar to Thame", "10 km", "5–5.5 hrs", 3800, 3800],
      ["Thame to Khumjung", "11 km", "5 hrs", 3790, 3790],
      ["Khumjung to Tengboche", "8 km", "5 hrs", 3860, 3860],
      ["Tengboche to Monjo", "15 km", "6–7 hrs", 3860, 2835],
      ["Monjo to Lukla", "13 km", "4–5 hrs", 2860, 2860],
      ["Lukla to Kathmandu", "Flight", "40 min", 2860, 1400],
      ["Kathmandu hotel to airport", "6 km drive", "30 min", 1400, null],
    ] as const).map(([route, distance, duration, maxAltitude, sleepAltitude], index) => ({ day: index + 1, route, distance, duration, maxAltitude, sleepAltitude })),
    included: [
      "Private airport pickup and drop-off",
      "2 nights at a 3-star Kathmandu hotel (twin sharing, breakfast)",
      "8 nights/9 days teahouse lodging & all trek meals (B, L, D)",
      "Kathmandu – Lukla – Kathmandu round-trip airfare",
      "English-speaking guide & porters (1 porter per 2 trekkers, max 20kg)",
      "Sagarmatha National Park, Pasang Lhamu & TIMS permits",
      "Duffle bag, sleeping bag, first aid kit, oximeter & staff insurance",
    ],
    excluded: [
      "Nepal 30-day multiple entry visa (USD 50)",
      "International airfare & travel/evacuation insurance",
      "Lunch & dinner during hotel stay in Kathmandu",
      "Hot showers, Wi-Fi & electronic charging at teahouses",
      "Personal gear, alcoholic/table drinks, snacks & tips",
    ],
    departuresIntro: "Join one of these guided group departures, or choose your own start date when you book.",
    departures: [0, 4, 7, 11].map((after, index) => ({
      startDate: toDate(first + after * DAY),
      endDate: toDate(first + (after + days - 1) * DAY),
      price,
      hasOwnPrice: false,
      spotsLeft: index === 2 ? 0 : 8,
    })),
    groupPrices: [
      { minPeople: 1, maxPeople: 3, price, offerPrice: null },
      { minPeople: 4, maxPeople: 6, price: Math.round(price * 95) / 100, offerPrice: null },
      { minPeople: 7, maxPeople: 10, price: Math.round(price * 90) / 100, offerPrice: null },
    ],
    tripMaps: [{ title: "Sample trip map", imageUrl: "/images/package-details/sample-map.webp", description: "A placeholder until the real map is added." }],
    information: [
      {
        title: "Best Time",
        text: "Spring (March–May) brings blooming rhododendrons and clear morning skies; Autumn (September–November) offers stable weather, dry trails, and major Nepalese festivals Dashain and Tihar. Winter and summer treks are also feasible with extra thermal or rain layers.",
        points: ["Clearest mountain views: October and November.", "Rhododendrons in bloom: March and April."],
      },
      { title: "Food & Lodging", text: "Nights on the trail are in family-run tea houses with twin rooms and shared dining halls. Meals are cooked fresh, from dal bhat to noodles, soups and pancakes.", points: ["Vegetarian meals at every stop.", "Sleeping bags are provided."] },
      { title: "Permits", text: "We arrange every permit before you arrive. Bring your passport and passport-size photos to the trip briefing in Kathmandu.", points: ["Sagarmatha National Park permit.", "Khumbu Pasang Lhamu municipality permit."] },
      { title: "Altitude & Insurance", text: "The route climbs slowly and includes a rest day in Namche Bazaar. Your guide checks oxygen levels every evening and will turn back early if anyone is unwell.", points: ["Insurance must cover trekking up to 4,000m.", "It must also cover helicopter evacuation."] },
    ],
    extras: [
      { id: "porter", name: "Dedicated Personal Porter (Up to 20 kg)", description: "1 shared porter per 2 trekkers is already included; add an extra private porter.", price: 180, chargeBy: "FLAT", peoplePerRoom: 2, maxQuantity: null },
      { id: "helicopter", name: "Kathmandu to Lukla Helicopter Upgrade (One-Way)", description: "Skip fixed-wing weather delays with a scenic shared helicopter transfer.", price: 350, chargeBy: "PERSON", peoplePerRoom: 2, maxQuantity: null },
      { id: "extra-night", name: "Extra Night in Kathmandu (3-Star Hotel, B&B)", description: "Add an extra acclimatization or rest night before or after your trek.", price: 130, chargeBy: "ROOM", peoplePerRoom: 2, maxQuantity: null },
    ],
    addOns: {
      intro: "Extra days in Nepal? Add a trip before or after your trek.",
      packageIds: ["chitwan-safari", "kathmandu-valley-ride"],
      descriptions: { "chitwan-safari": "Rhinos, crocodiles and Tharu villages in the lowlands.", "kathmandu-valley-ride": "Old towns and hill views around the capital." },
    },
    knowBefore: [
      { title: "How difficult is the trek?", text: "<p>Most days have four to six hours of walking.</p><h3>Fitness</h3><p>Regular hill walks before you travel help a lot.</p>" },
      { title: "Average temperatures", text: "<table><tbody><tr><th>Season</th><th>Namche Bazaar</th></tr><tr><td>Spring</td><td>Day: 5 to 12°C</td></tr><tr><td>Autumn</td><td>Day: 4 to 11°C</td></tr></tbody></table>" },
    ],
    packing: {
      intro: "Pack light, in layers. Leave anything you don’t need at your hotel in Kathmandu.",
      categories: [
        { title: "Clothing", items: ["Thermal underwear", "Fleece jacket", "Waterproof jacket"] },
        { title: "Footwear", items: ["Worn-in trekking boots", "Sandals for the lodge"] },
        { title: "Documents & Money", items: ["Passport and visa", "Rupees in small notes"] },
      ],
    },
    faqs: [
      {
        title: "Planning & Booking",
        items: [
          { question: "How early should I book?", answer: "At least a month or two ahead for spring and autumn, when the lodges fill up." },
          { question: "Can I change my dates after booking?", answer: "Often, depending on availability. Please tell us as early as you can." },
        ],
      },
      {
        title: "On the Trail",
        items: [
          { question: "Do I need trekking experience?", answer: "No, but you should be reasonably fit and wear worn-in boots." },
          { question: "Is the water safe to drink?", answer: "Only drink boiled or treated water. Bring a refillable bottle and purification tablets." },
        ],
      },
    ],
  };
}
