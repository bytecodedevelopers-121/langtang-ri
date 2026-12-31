import { GHOREPANI_KNOW_BEFORE } from './ghorepani-know-before';
import type { SamplePackage } from './package-samples';

/**
 * From the written brief for this trek (Designs/demopackage), shortened to what a package can hold.
 * The brief disagrees with itself in places. Its itinerary and its list of what is included were followed.
 */

type Day = SamplePackage['details']['itinerary'][number];
type RouteStop = SamplePackage['route']['stops'][number];

const HOTEL = '2–3-star hotel';
const TEA_HOUSE = 'Tea house';
const ALL_MEALS = 'B, L, D';

const html = (...paragraphs: string[]) => paragraphs.map((text) => (text.startsWith('<ul>') ? text : `<p>${text}</p>`)).join('');
const bullets = (...items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;

const day = (title: string, maxAltitude: number, accommodation: string, meals: string, ...paragraphs: string[]): Day => ({
  title,
  description: html(...paragraphs),
  accommodation,
  meals,
  maxAltitude,
});

const stop = (
  name: string,
  altitude: number,
  onDay: number,
  [x, y]: [number, number],
  label: RouteStop['label'],
  stay: { name: string; walk: string; description: string; highlights: string[]; amenities?: string[] },
  photo?: RouteStop['photo'],
): RouteStop => ({
  name,
  altitude,
  day: onDay,
  x,
  y,
  label,
  stay: { ...stay, description: html(stay.description), amenities: stay.amenities ?? ['Twin rooms', 'Shared dining hall'], photos: [] },
  photo,
});

type FaqGroup = NonNullable<SamplePackage['details']['faqs']>[number];

const faqGroup = (title: string, items: [question: string, answer: string][]): FaqGroup => ({
  title,
  items: items.map(([question, answer]) => ({ question, answer: html(answer) })),
});

/** For the table of days: [route, distance, time, altitude of the night]. */
const DAY_FACTS: [route: string, distance: string, duration: string, sleepAltitude: number | null][] = [
  ['Airport to Kathmandu hotel', 'Local transfer', '15–30 min drive', 1300],
  ['Kathmandu sightseeing', 'Local transfers', 'About 6 hrs', 1300],
  ['Kathmandu to Pokhara', '200 km drive', '6–8 hrs drive', 960],
  ['Pokhara to Ulleri, then Banthanti', '52 km drive, 1–2 km walk', '2.5 hrs drive, 45–90 min walk', 2250],
  ['Banthanti to Ghorepani', '7–9 km walk', '4–5 hrs walk', 2900],
  ['Ghorepani to Poon Hill and back, then Tadapani', '3–6 km climb, 8–12 km walk', '2 hrs climb, 5–6 hrs walk', 2630],
  ['Tadapani to Ghandruk, then Pokhara', '6–8 km walk, 55–60 km drive', '6–7 hrs walk, 3–3.5 hrs drive', 960],
  ['Pokhara to Kathmandu', '200 km drive', '6–8 hrs drive', 1300],
  ['Kathmandu hotel to airport', 'Local transfer', '15–30 min drive', null],
];

const withDayFacts = (days: Day[]): Day[] =>
  days.map((item, index) => {
    const [route, distance, duration, sleepAltitude] = DAY_FACTS[index]!;
    return { ...item, route, distance, duration, sleepAltitude };
  });

export const GHOREPANI_POON_HILL: SamplePackage = {
  basics: {
    name: 'Ghorepani Poon Hill Trek',
    price: 800,
    durationDays: 9,
    seasons: ['APR_MAY', 'SEP_DEC'],
    isFeatured: false,
    mapLocation: { region: 'annapurna', latitude: 28.4003, longitude: 83.6897 },
  },
  destination: 'nepal',
  activity: 'trekking',
  photo: 'permits/hero.webp',
  details: {
    headline: 'Sunrise over the Annapurna and Dhaulagiri ranges',
    overview: html(
      'The Ghorepani Poon Hill Trek is a 9-day trip in the Annapurna region of Nepal, through green forests, traditional villages and the homes of hospitable hill communities. It is short enough to fit into most holidays, and a fine first trek in the Himalayas.',
      'The highlight is sunrise from <strong>Poon Hill (3,210m)</strong>, when golden light reaches the Annapurna and Dhaulagiri ranges. On a clear morning you can see Annapurna I, Annapurna South, Dhaulagiri, Hiunchuli, Machhapuchhre (Fishtail) and Nilgiri.',
      'The trip starts in Kathmandu, with a day of guided sightseeing, and continues by road to Pokhara and the trailhead at Ulleri. The trail climbs through rhododendron forest to Ghorepani, follows a wooded ridge to Tadapani, and comes down to the Gurung village of Ghandruk. Because it ends at Ghandruk, you don’t walk back the way you came.',
      'Along the way you stay in mountain tea houses and meet the Gurung and Magar people who live in these hills. The trek is easy to moderate, and suits active beginners, families with a suitable level of fitness, and experienced trekkers who want a scenic walk.',
      '<strong>Why trek with Langtang Ri?</strong>',
      bullets(
        '<strong>Pickup at any hour:</strong> someone will be waiting at the airport with your name, however late you land.',
        '<strong>Meals sorted:</strong> breakfast, lunch and dinner are covered on the trail.',
        '<strong>A guide who walks at your pace:</strong> the group moves at the speed of its slowest member, and the guide takes care of tea houses, permits and the route.',
        '<strong>A team you can trust:</strong> we are a registered Nepali company, with offices in Nepal, Australia and Japan, and stay with you from booking to departure.',
      ),
    ),
    highlights: [
      '<strong>Sunrise at Poon Hill:</strong> a famous panorama of Annapurna, Dhaulagiri and Machhapuchhre.',
      '<strong>Local culture:</strong> the traditions of the Gurung and Magar people, in their own villages.',
      '<strong>Himalayan views:</strong> mountains in sight along much of the trail.',
      '<strong>Charming villages:</strong> daily life in Ghorepani, Tadapani and Ghandruk.',
      '<strong>Good trails:</strong> well maintained and clearly marked.',
      '<strong>Plants and wildlife:</strong> oak and rhododendron forest, in flower in spring.',
    ],
    maxAltitude: 3210,
    grade: 'Easy to moderate',
    startsAndEnds: 'Kathmandu',
    groupSize: 'Flexible',
    facts: {
      accommodation: '2–3-star hotels and tea houses',
      meals: 'All meals on the trek, breakfast in the cities',
      transport: 'Private vehicle and tourist bus',
      guide: 'Licensed guide, one porter for every 2 trekkers',
      permits: 'ACAP and TIMS card',
      language: 'English',
    },
    itineraryIntro: html('Four days on the trail, with a day of sightseeing in Kathmandu and a night in Pokhara before and after. Distances and times are approximate.'),
    itinerary: withDayFacts([
      day('Arrive in Kathmandu (1,300m)', 1300, HOTEL, '',
        'Our representative meets you at Tribhuvan International Airport and takes you to your hotel, 15 to 30 minutes away by private vehicle.',
        'Relax after your journey, or explore the shops and restaurants of Thamel. This is also a good time to go through your trekking gear and ask our team any questions. Lunch and dinner are at your own expense.'),
      day('Kathmandu sightseeing (1,300m) · 6 hrs', 1300, HOTEL, 'B',
        'After breakfast, explore the historic sights of the Kathmandu Valley with a licensed guide and a private vehicle.',
        bullets(
          '<strong>Pashupatinath Temple:</strong> a sacred Hindu temple dedicated to Lord Shiva, on the banks of the Bagmati River. The main temple, with its golden roof and silver doors, is seen from outside. Please watch the cremation ceremonies along the ghats quietly and respectfully.',
          '<strong>Boudhanath Stupa:</strong> one of Nepal’s most important Buddhist pilgrimage sites, known for its white dome and the all-seeing eyes of Buddha. Walk clockwise around it past prayer wheels, monasteries and craft shops, then take a break in a rooftop cafe.',
          '<strong>Swayambhunath Stupa:</strong> the “Monkey Temple”, on a hilltop above the city, mixes Buddhist and Hindu traditions. On a clear day it has wide views of the valley.',
          '<strong>Kathmandu Durbar Square:</strong> Newari architecture, the old royal palace of Hanuman Dhoka, Taleju Temple, and Kumari Ghar, the home of the Living Goddess.',
        ),
        'Have lunch at a restaurant of your choice before the drive back to your hotel. In the evening, meet your guide to check the schedule, permits and equipment. You can rent or buy anything missing in Thamel, and leave extra luggage at the hotel.'),
      day('Drive to Pokhara (960m) · 6–8 hrs', 1300, HOTEL, 'B',
        'Take the tourist bus west through the middle hills, following the Trishuli and Marsyangdi rivers past small towns and farmland. It is about 200 km, with stops along the way. Road work and weather can cause delays.',
        'In Pokhara, check in and enjoy the rest of the afternoon beside Phewa Lake. Lunch and dinner are at your own expense.'),
      day('Drive to Ulleri & trek to Banthanti (2,250m) · 45–90 min walk', 2250, TEA_HOUSE, ALL_MEALS,
        'After breakfast, a private vehicle takes you 52 km (about 2.5 hours) through the Annapurna foothills to Ulleri. The road avoids the long stone steps that lead up from below.',
        'From Ulleri it is a short uphill walk of 1–2 km, past stone houses, fields and small patches of trees. After checking in, look around Banthanti, have dinner in the lodge and prepare for a longer day tomorrow.'),
      day('Trek to Ghorepani (2,900m) · 4–5 hrs', 2900, TEA_HOUSE, ALL_MEALS,
        'Follow the forest trail through oak and rhododendron, past streams and up uneven stone steps, for 7–9 km. In spring the rhododendrons are in flower.',
        'The trail continues through the small settlement of Nangethanti and up to Ghorepani. In good weather, the Dhaulagiri and Annapurna ranges appear through gaps in the trees.',
        'Spend the afternoon resting or on a short walk. Your guide explains the plan for the early climb of Poon Hill and which warm clothes to bring.'),
      day('Sunrise at Poon Hill (3,210m) & trek to Tadapani (2,630m) · 7–8 hrs', 3210, TEA_HOUSE, ALL_MEALS,
        'Leave before dawn with a headlamp and warm clothes. The climb takes about an hour. When the sky is clear, you see Dhaulagiri, Annapurna South, Hiunchuli and Machhapuchhre at sunrise. Return to the lodge for breakfast.',
        'The trek continues along a forested ridge to Tadapani by way of Deurali, 8–12 km with several ups and downs. You pass another village called Banthanti, not the one where you slept on Day 4.',
        'The last part drops to a stream and climbs to Tadapani, which has fine views of Annapurna South and Machhapuchhre on a clear day.'),
      day('Trek to Ghandruk (1,950m) & drive to Pokhara · 6–7 hrs walk', 2630, HOTEL, 'B, L',
        'The trail goes down 6–8 km through rhododendron and oak forest, with clearings and stone steps. Take your time, especially when it is wet.',
        'Ghandruk is a traditional Gurung village of stone houses with views of the Annapurna peaks. Visit the Gurung museum and handicraft centre if they are open.',
        'A private vehicle then takes you back to Pokhara, 55–60 km and 3 to 3.5 hours away. The evening is free, and dinner is at your own expense.'),
      day('Drive to Kathmandu (1,300m) · 6–8 hrs', 1300, HOTEL, 'B',
        'Take the tourist bus back through the central hills, with their rivers, terraces and villages. There is a stop for lunch at your own expense.',
        'In Kathmandu, visit the local shops for souvenirs, or rest at the hotel.'),
      day('Departure from Kathmandu', 1300, '', 'B',
        'Have breakfast at the hotel if your flight time allows. A private vehicle takes you to Tribhuvan International Airport, 15 to 30 minutes away. Please allow time for traffic and check-in, and make sure you have your passport and travel documents.'),
    ]),
    included: [
      'Airport pickup and drop-off by private vehicle',
      '5 nights in 2–3-star hotels in Kathmandu and Pokhara, in twin or double rooms with breakfast',
      'Kathmandu sightseeing with an English-speaking guide, private transport and entrance fees',
      'Kathmandu – Pokhara – Kathmandu by tourist bus',
      'Pokhara – Ulleri and Ghandruk – Pokhara by private vehicle',
      '3 nights in standard tea houses during the trek',
      'Breakfast (with 2 cups of tea or coffee), lunch and dinner during the trek',
      'Sleeping bag',
      'Annapurna trekking map for the group',
      'Annapurna Conservation Area Permit',
      'TIMS permit',
      'Government-licensed, English-speaking guide, trained in first aid and eco-trekking',
      'One porter for every 2 trekkers',
      'Accommodation, meals, salary, equipment, transport and insurance for trekking staff',
      'Travel and rescue arrangements',
      'First aid kit',
      'All government taxes',
    ],
    excluded: [
      'International flights',
      'Nepal visa fee (US$50 per person for 30 days)',
      'Lunch and dinner in Kathmandu and Pokhara',
      'Flights between Kathmandu and Pokhara (an optional extra)',
      'Tips for Nepali staff',
      'Travel insurance, and medical evacuation in an emergency',
      'Personal gear and clothing',
      'Personal expenses, such as drinks, snacks, hot showers, charging and laundry',
      'Extra costs caused by mishaps, landslides and other events outside our control, charged at actual cost',
      'Anything not listed as included',
    ],
    departuresIntro: html('Tell us your dates and group size, and we will arrange the trek for you. We recommend booking a month or two ahead for spring and autumn, when lodges fill up.'),
    // All of it is in the longer topics.
    information: [],
    knowBefore: GHOREPANI_KNOW_BEFORE,
    packing: {
      intro: html('Pack light, in layers: days can be warm, and nights close to freezing. We can lend you a sleeping bag and a down jacket, to be returned after the trek, and we provide a trekking map and a carry bag. Leave anything you don’t need on the trek at your hotel in Kathmandu.'),
      categories: [
        {
          title: 'Clothing',
          items: [
            '2 or 3 moisture-wicking T-shirts',
            'Thermal underwear, top and bottom',
            'Fleece jacket or down sweater (we can lend you a down jacket)',
            'Waterproof, windproof jacket',
            'Waterproof, windproof trousers',
            'Trekking trousers',
            'Buff or scarf',
            'Warm gloves, a warm hat and a sun hat',
            'Wool socks',
          ],
        },
        {
          title: 'Footwear',
          items: [
            'Worn-in trekking boots with good ankle support and grip',
            'Camp shoes or sandals for evenings in the lodge',
          ],
        },
        {
          title: 'Gear',
          items: [
            'Backpack (40 to 50 litres)',
            'Day pack',
            'Sleeping bag, −10 to −15°C (we can lend you one)',
            'Headlamp with extra batteries',
            'Water bottles, for at least 1 litre',
            'Water purification tablets or a filter',
            'Trekking poles',
            'Dry bags or plastic bags for clothes and electronics',
          ],
        },
        {
          title: 'Documents & Money',
          items: [
            'Passport and visa',
            'Copies of your permits, which we arrange',
            'Nepalese rupees, preferably in small notes',
            'Printed copy of your travel insurance policy',
          ],
        },
        {
          title: 'Personal Items',
          items: [
            'Sunglasses',
            'High-SPF sunscreen',
            'Lip balm with SPF',
            'Toiletries: toilet paper, hand sanitizer, wet wipes, soap, toothbrush and toothpaste',
            'Quick-dry towel',
            'Personal medication and blister plasters',
            'Small personal first aid kit (your guide carries one for the group)',
            'Small travel pillow',
            'Camera or smartphone',
            'Power bank (10,000 to 20,000 mAh) and a universal adapter',
            'Snacks, such as nuts and chocolate',
          ],
        },
      ],
    },
    faqs: [
      faqGroup('Planning & Booking', [
        ['What is the best time for the Ghorepani Poon Hill Trek?', 'Spring (March to May) and autumn (September to early December). The trails are dry, and you have a good chance of a clear sunrise. October, November, March and April are the best months.'],
        ['How many days does the trek take?', 'The package is 9 days from arrival to departure, with 4 days of walking. If you have less time, the trek can also be done from Pokhara in 3 to 5 days.'],
        ['How do I book the trek?', 'Send us your dates and number of people on our website or WhatsApp. We then confirm your transfers, guide and price, and walk you through the process.'],
        ['How early should I book?', 'At least a month or two ahead for spring and autumn, when the lodges fill up. Last-minute bookings may be possible.'],
        ['Can I change my dates after booking?', 'Possibly, depending on availability. Please tell us as early as you can.'],
        ['Can I change the itinerary?', 'Yes. Tell us what you would like, and we will see what we can do with the transport and the lodges.'],
        ['What is the cancellation policy?', 'The charge depends on how close to the departure date you cancel. Please ask us for the details when you book.'],
      ]),
      faqGroup('Difficulty & Trail', [
        ['How hard is the Ghorepani Poon Hill Trek?', 'It is easy to moderate: most days have 4 to 6 hours of walking, on stone steps and forest paths. Some parts are steep, but no climbing ability is needed.'],
        ['Do I need trekking experience?', 'No. This is a good first Himalayan trek, but you should be reasonably fit and wear worn-in boots.'],
        ['Is the trek suitable for beginners, children and older people?', 'Yes. Children from about 10 years old and fit people in their 60s and 70s have done this walk. If you have a heart, lung or joint condition, please see your doctor first.'],
        ['What are the trails like?', 'Stone steps, forest paths and village lanes. Some parts are quite steep, and the steps are very slippery when wet, so good boots and poles are needed.'],
        ['What is the highest point on the trek?', 'Poon Hill, at 3,210m. The highest night is at Ghorepani, at about 2,900m.'],
        ['Will I have a guide?', 'Yes. A licensed, experienced guide makes the trip easier and safer, books the lodges and looks after the permits.'],
        ['Can I hire a porter?', 'A porter is already included: one for every two trekkers, to carry your main bags.'],
      ]),
      faqGroup('Weather & Views', [
        ['Will I definitely see the sunrise from Poon Hill?', 'Nobody can promise it, as it depends on the weather. Spring and autumn give the best chance. If you would like a spare morning at Ghorepani in case of clouds, ask us about an extra night when you book.'],
        ['What can I see along the way?', 'Poon Hill, Ghorepani, rhododendron and oak forests, Tadapani, the Gurung village of Ghandruk, and views of Dhaulagiri, Annapurna and Machhapuchhre.'],
        ['What is the weather like during the trek?', 'Mornings are usually clear, afternoons can be cloudy, and nights are cold at Ghorepani. Rain and snow depend on the season: see Best Time under Know Before You Go.'],
        ['How cold is it in Ghorepani?', 'In spring, days are about 10 to 18°C (50 to 64°F) and nights 0 to 8°C (32 to 46°F). In autumn, nights can go down to −3°C (27°F). The villages lower down are warmer.'],
      ]),
      faqGroup('Cost, Permits & Travel', [
        ['What is included in the package?', 'Your guide, a porter for every two trekkers, permits, meals on the trail, three nights in tea houses, five hotel nights in Kathmandu and Pokhara with breakfast, sightseeing in Kathmandu, airport transfers, road transport and government taxes.'],
        ['What is not included in the price?', 'International flights, your visa, travel insurance, lunch and dinner in Kathmandu and Pokhara, drinks, hot showers, charging, Wi-Fi, laundry and tips.'],
        ['What permits do I need?', 'An Annapurna Conservation Area Permit, and a TIMS card where required. We organize both for you.'],
        ['Do I need a visa for Nepal?', 'Most visitors do. You can get one on arrival at Kathmandu airport, or apply online before you travel. Check the official immigration website for the latest rules and fees.'],
        ['How long must my passport be valid?', 'At least six months beyond your entry date.'],
        ['Do I need travel insurance?', 'It is highly recommended. It covers medical costs, delays and evacuation if anything goes wrong.'],
        ['What should my insurance cover?', 'Trekking up to 4,000m, medical costs, helicopter evacuation, and delays or cancellations.'],
        ['Can I fly between Pokhara and Kathmandu?', 'The trip uses the tourist bus, but you can add a flight as an optional extra. It takes about 20 minutes and gives you a last look at the foothills from the air.'],
        ['What happens if my flight from Pokhara is cancelled?', 'If you added the flight and the weather cancels it, we take you by road instead, which takes 6 to 8 hours. Please keep a spare day before your international flight.'],
        ['Should I tip my guide and porter?', 'Tipping isn’t mandatory, but it is customary to thank your guide, porter and driver at the end of the trip. Many groups collect the tip together.'],
      ]),
      faqGroup('Food & Lodging', [
        ['What food can I expect?', 'Simple, hot meals such as dal bhat (rice and lentils), noodles, soup, eggs and momos, with tea or coffee at breakfast.'],
        ['What can be done if I have a special diet?', 'Vegetarian and vegan meals, and meals suitable for many allergies, can be organized in advance. Please tell us when you book.'],
        ['What kind of rooms do we stay in?', 'On the trail, basic tea house rooms with beds, a mattress, a pillow and a blanket. They aren’t heated, so a warm sleeping bag helps. We can lend you one.'],
        ['Is the water safe to drink?', 'Always use boiled or treated water. Bring purification tablets or a filter and a refillable bottle, or buy boiled water from the lodge.'],
        ['Can I charge my phone and use the internet?', 'Yes, for a small fee in most villages. Wi-Fi and phone signals are weak in some areas, so download what you need in advance.'],
      ]),
      faqGroup('Packing & Culture', [
        ['What clothes should I pack?', 'Moisture-wicking shirts, a fleece, a warm jacket, a waterproof jacket, trekking trousers, a warm hat, gloves and wool socks.'],
        ['What footwear do I need?', 'Sturdy, worn-in trekking boots with good grip, plus light shoes or sandals for the tea house.'],
        ['Do I need a sleeping bag and down jacket?', 'You can bring your own, or borrow ours and return them at the end of the trek.'],
        ['What should I leave at home?', 'Heavy items, extra clothes and valuables. Keep your bag light.'],
        ['Can I leave extra baggage in Kathmandu?', 'Yes. Most hotels keep your extra bags while you are trekking, so you only carry what you need.'],
        ['What local manners should I know?', 'Greet people with “Namaste”, dress modestly, ask before photographing people or temples, and pass mani walls and stupas on the left, so that they are on your right.'],
        ['Can I join local festivals?', 'Yes. If your trek falls on one, it is a good chance to meet the Gurung people and experience local culture. Visitors are welcome if they stay respectful.'],
      ]),
    ],
  },
  route: {
    returnsToStart: true,
    stops: [
      stop('Pokhara', 960, 3, [62, 82], 'right', { name: HOTEL, walk: '6–8 hrs by bus', description: 'A night in the lakeside city before the trek, and another after it.', highlights: ['Phewa Lake', 'Free afternoon'], amenities: ['Breakfast', 'Twin or double rooms'] }),
      stop('Banthanti', 2250, 4, [34, 72], 'below', { name: 'Tea house in Banthanti', walk: '2.5 hrs by road, 45–90 min walk', description: 'A small village a short walk above the road at Ulleri.', highlights: ['Stone houses and fields', 'First night on the trail'] }),
      stop('Ghorepani', 2900, 5, [24, 46], 'right', { name: 'Tea house in Ghorepani', walk: '4–5 hrs • +650m', description: 'A mainly Magar village on the ridge below Poon Hill. This is the highest night of the trek.', highlights: ['Oak and rhododendron forest', 'Views of Dhaulagiri'] }, { file: 'home/trek-forest-trail.webp', caption: 'Forest trail' }),
      stop('Poon Hill', 3210, 6, [15, 22], 'above', { name: 'Tea house in Tadapani', walk: '1 hr climb before dawn', description: 'A sunrise climb. You return to Ghorepani for breakfast, then trek on to Tadapani.', highlights: ['Highest point of the trek', 'Annapurna and Dhaulagiri ranges'] }, { file: 'permits/hero.webp', caption: 'First light on the Himalayas' }),
      stop('Tadapani', 2630, 6, [46, 26], 'above', { name: 'Tea house in Tadapani', walk: '5–6 hrs', description: 'A forest village at the end of the ridge walk from Ghorepani.', highlights: ['Views of Annapurna South', 'Views of Machhapuchhre'] }),
      stop('Ghandruk', 1950, 7, [68, 42], 'right', { name: `${HOTEL} in Pokhara`, walk: '6–7 hrs • −680m', description: 'A traditional Gurung village, where the trek ends. You drive on to Pokhara for the night.', highlights: ['Gurung museum', 'Stone houses'], amenities: ['Breakfast', 'Twin or double rooms'] }, { file: 'home/destination-nepal.webp', caption: 'Hill village below the mountains' }),
    ],
  },
  addOns: {
    intro: html('Have some extra days in Nepal? Add a trip before or after your trek. Besides those shown here, we can arrange Bardiya National Park, Lumbini, and longer stays in Kathmandu or Pokhara. Tell us how many days you have, and we will put together an itinerary for you.'),
    slugs: ['chitwan-jungle-safari'],
  },
  seo: {
    metaTitle: 'Ghorepani Poon Hill Trek: 9-Day Itinerary & Cost',
    metaDescription: 'See the sun rise over Annapurna and Dhaulagiri from Poon Hill (3,210m) on a 9-day guided trek from Kathmandu. Itinerary, cost, packing list and FAQs.',
    imageAlt: 'Early light on snow-covered Himalayan peaks above green hills',
  },
  // The brief has one price for everyone, and no dates.
  groupPrices: [],
  departures: [],
};
