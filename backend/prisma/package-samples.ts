import type { CreatePackageDtoType, PackageDetailsDtoType, PackageExtra, PackageRouteDtoType } from '../src/modules/package/dto';
import { GHOREPANI_POON_HILL } from './ghorepani-sample';

type Day = PackageDetailsDtoType['itinerary'][number];
type Stop = PackageRouteDtoType['stops'][number];

type NewerParts = 'facts' | 'moreFacts' | 'knowBefore' | 'packing' | 'faqs';

export interface SamplePackage {
  basics: Omit<CreatePackageDtoType, 'destinationId' | 'activityId' | 'imageUrl' | 'isActive' | 'overview'>;
  destination: string;
  activity: string;
  /** Files in frontend/public/images. */
  photo: string;
  /** Most leave out the newer parts. */
  details: Omit<PackageDetailsDtoType, NewerParts | 'addOns'> & Partial<Pick<PackageDetailsDtoType, NewerParts>>;
  route: Omit<PackageRouteDtoType, 'stops'> & { stops: (Stop & { photo?: { file: string; caption: string } })[] };
  /** Trips to combine it with, by slug. They must come before it in the list. */
  addOns?: { intro: string; slugs: string[] };
  seo?: { metaTitle: string; metaDescription: string; imageAlt: string };
  /** Paid add-ons. */
  extras?: PackageExtra[];
  /** [from, to, price per person]. */
  groupPrices: [minPeople: number, maxPeople: number, price: number][];
  /** Each is used on its next occurrence: [month, day, places left, own price]. */
  departures: [month: number, day: number, spotsLeft: number, price?: number][];
}

const HOTEL = '3-star hotel';
const TEA_HOUSE = 'Tea house';
const ALL_MEALS = 'B, L, D';

const day = (title: string, description: string, maxAltitude: number, accommodation = TEA_HOUSE, meals = ALL_MEALS): Day => ({
  title,
  description: `<p>${description}</p>`,
  accommodation,
  meals,
  maxAltitude,
});

const stop = (
  name: string,
  altitude: number,
  onDay: number,
  [x, y]: [number, number],
  label: Stop['label'],
  stay: { name: string; walk?: string; description: string; highlights: string[]; amenities?: string[] },
  photo?: { file: string; caption: string },
): SamplePackage['route']['stops'][number] => ({
  name,
  altitude,
  day: onDay,
  x,
  y,
  label,
  stay: { name: stay.name, walk: stay.walk ?? '', description: `<p>${stay.description}</p>`, highlights: stay.highlights, amenities: stay.amenities ?? ['Twin rooms', 'Shared dining hall'], photos: [] },
  photo,
});

const arrival = day('Arrive in Kathmandu (1,400m)', 'We meet you at the airport and drive you to your hotel. In the evening, meet your guide for a trip briefing and gear check.', 1400, HOTEL, '');
const departure = day('Departure from Kathmandu', 'A private transfer takes you to the airport in time for your flight home.', 1400, '', 'B');

const notIncluded = (cities: string) => [
  'Nepal entry visa',
  'International flights',
  'Travel insurance, including helicopter evacuation',
  `Lunch and dinner in ${cities}`,
  'Hot showers, Wi-Fi and battery charging on the trail',
  'Drinks, snacks, personal gear and tips',
];

const DEPARTURES_INTRO = '<p>Join one of these guided group departures, or ask us for a private trip on your own dates.</p>';

const foodAndLodging = {
  title: 'Food & Lodging',
  text: '<p>Nights on the trail are in family-run tea houses with simple twin rooms and a shared dining hall. Meals are cooked to order, from dal bhat to noodles, soups and pancakes.</p>',
  points: ['Vegetarian meals are available at every stop.', 'Bathrooms are usually shared.', 'Carry cash: there are few reliable ATMs on the trail.'],
};

const altitude = (highest: string, insured: string) => ({
  title: 'Altitude & Insurance',
  text: `<p>The trip reaches ${highest}. Your guide checks how everyone feels each evening, and changes the plan or turns back if someone shows signs of altitude sickness.</p>`,
  points: [`Insurance must cover trekking up to ${insured}.`, 'It must also cover helicopter evacuation.', 'Talk to your doctor before the trip if you have a heart or lung condition.'],
});

export const SAMPLE_PACKAGES: SamplePackage[] = [
  {
    basics: {
      name: 'Langtang Valley Trek',
      price: 790,
      durationDays: 10,
      seasons: ['APR_MAY', 'SEP_DEC'],
      isFeatured: true,
      mapLocation: { region: 'langtang', latitude: 28.2117, longitude: 85.5683 },
    },
    destination: 'nepal',
    activity: 'trekking',
    photo: 'home/hero-himalaya.webp',
    details: {
      headline: 'High Himalayan valleys, a day’s drive from Kathmandu',
      overview:
        '<p>The Langtang Valley is the closest high Himalayan trek to Kathmandu, and needs no mountain flight. The trail climbs through oak and rhododendron forest beside the Langtang Khola, then opens into wide yak pastures below Langtang Lirung (7,227m).</p><p>Along the way you stay with Tamang families who rebuilt their villages after the 2015 earthquake. A free day at Kyanjin Gompa leaves time to climb <strong>Kyanjin Ri (4,773m)</strong> for a view over the whole valley.</p>',
      highlights: [
        'Sunrise from Kyanjin Ri (4,773m).',
        'Kyanjin Gompa monastery and the valley’s yak cheese factory.',
        'Close views of Langtang Lirung (7,227m).',
        'Tamang culture and food in family-run tea houses.',
        'Forests that are home to langur monkeys and red pandas.',
        'No domestic flights, so fewer weather delays.',
      ],
      maxAltitude: 4773,
      grade: 'Moderate',
      startsAndEnds: 'Kathmandu',
      groupSize: '2–12 people',
      itineraryIntro: '<p>Six days of walking, with a full day at Kyanjin Gompa to get used to the altitude.</p>',
      itinerary: [
        arrival,
        day('Drive to Syabrubesi (1,460m) · 7–8 hrs', 'Follow the Trishuli river north on a winding mountain road to Syabrubesi, where the trek begins.', 1460),
        day('Trek to Lama Hotel (2,380m) · 6 hrs', 'Cross the Bhote Koshi and climb steadily through bamboo and oak forest. Watch the cliffs for langur monkeys and wild honeycombs.', 2380),
        day('Trek to Langtang Village (3,430m) · 6–7 hrs', 'The forest thins out and the valley opens. Pass the memorial to those lost in the 2015 earthquake before reaching the rebuilt village.', 3430),
        day('Trek to Kyanjin Gompa (3,870m) · 3–4 hrs', 'A short day past mani walls and yak pastures. Visit the monastery and the cheese factory in the afternoon.', 3870),
        day('Climb Kyanjin Ri (4,773m) · 4–5 hrs', 'Start early for the steep climb to the prayer flags on Kyanjin Ri. Prefer a rest? Walk along the flat valley floor instead.', 4773),
        day('Trek down to Lama Hotel (2,380m) · 6–7 hrs', 'Walk back down the valley, from open pasture into the forest.', 3870),
        day('Trek to Syabrubesi (1,460m) · 5 hrs', 'The last day of walking, followed by a farewell dinner with your guide and porters.', 2380),
        day('Drive to Kathmandu (1,400m) · 7–8 hrs', 'Drive back to the city, with a free evening in Thamel.', 1950, HOTEL, 'B, L'),
        departure,
      ],
      included: [
        'Airport pickup and drop-off',
        '2 nights in a 3-star hotel in Kathmandu, with breakfast',
        '7 nights in tea houses, with all meals on the trek',
        'Kathmandu – Syabrubesi – Kathmandu by shared jeep',
        'Licensed English-speaking guide, and one porter for every 2 trekkers',
        'Langtang National Park permit and TIMS card',
        'First aid kit, and insurance for guide and porters',
      ],
      excluded: notIncluded('Kathmandu'),
      departuresIntro: DEPARTURES_INTRO,
      information: [
        { title: 'Best Time', text: '<p>Spring brings rhododendrons in bloom, and autumn the clearest skies. Snow can close the upper valley in January and February.</p>', points: ['Clearest views: October and November.', 'Rhododendrons in bloom: late March and April.'] },
        foodAndLodging,
        { title: 'Permits', text: '<p>We arrange every permit before the trek starts. Bring your passport to the briefing in Kathmandu.</p>', points: ['Langtang National Park entry permit.', 'TIMS card.'] },
        altitude('4,773m on Kyanjin Ri', '5,000m'),
      ],
    },
    route: {
      returnsToStart: true,
      stops: [
        stop('Kathmandu', 1400, 1, [16, 86], 'right', { name: HOTEL, description: 'A comfortable hotel close to Thamel.', highlights: ['Trip briefing', 'Gear check'], amenities: ['Wi-Fi', 'Hot shower', 'Breakfast'] }),
        stop('Syabrubesi', 1460, 2, [22, 44], 'above', { name: 'Tea house in Syabrubesi', walk: '7–8 hrs by jeep', description: 'A roadside village where the trail begins.', highlights: ['Trishuli river road', 'First night in the hills'] }),
        stop('Lama Hotel', 2380, 3, [42, 52], 'below', { name: 'Tea house at Lama Hotel', walk: '6 hrs • +920m', description: 'A small forest settlement beside the river.', highlights: ['Bamboo and oak forest', 'Langur monkeys'] }, { file: 'home/trek-forest-trail.webp', caption: 'Forest trail' }),
        stop('Langtang Village', 3430, 4, [60, 38], 'above', { name: 'Tea house in Langtang', walk: '6–7 hrs • +1,050m', description: 'A Tamang village rebuilt after the 2015 earthquake.', highlights: ['Earthquake memorial', 'Views of Langtang Lirung'] }),
        stop('Kyanjin Gompa', 3870, 5, [78, 30], 'above', { name: 'Tea house in Kyanjin Gompa', walk: '3–4 hrs • +440m', description: 'The last village in the valley, ringed by glaciers and peaks.', highlights: ['Monastery', 'Yak cheese factory'] }, { file: 'home/hero-himalaya.webp', caption: 'Mountains above the valley' }),
        stop('Kyanjin Ri', 4773, 6, [88, 16], 'below', { name: 'Tea house in Kyanjin Gompa', walk: '4–5 hrs there and back', description: 'A morning climb. You sleep in Kyanjin Gompa again.', highlights: ['Highest point of the trek', 'View over the whole valley'] }),
      ],
    },
    groupPrices: [[1, 1, 790], [2, 4, 740], [5, 8, 690], [9, 12, 650]],
    departures: [[3, 22, 10], [4, 12, 6], [10, 4, 12], [10, 18, 4, 840], [11, 8, 0]],
  },
  {
    basics: {
      name: 'Everest Base Camp Trek',
      price: 1490,
      durationDays: 14,
      seasons: ['APR_MAY', 'SEP_DEC'],
      isFeatured: true,
      mapLocation: { region: 'everest', latitude: 28.0043, longitude: 86.857 },
    },
    destination: 'nepal',
    activity: 'trekking',
    photo: 'about/about-hero.webp',
    details: {
      headline: 'Walk to the foot of the world’s highest mountain',
      overview:
        '<p>This is the classic Khumbu trek: a flight to Lukla, the Sherpa town of Namche Bazaar, the monastery at Tengboche, and at last the edge of the Khumbu Icefall at <strong>Everest Base Camp (5,364m)</strong>.</p><p>Two days are set aside for getting used to the altitude, at Namche and at Dingboche. The morning after base camp you climb Kala Patthar for the best view of Everest’s summit.</p>',
      highlights: [
        'Everest Base Camp (5,364m), beside the Khumbu Icefall.',
        'Sunrise over Everest from Kala Patthar (5,545m).',
        'Tengboche Monastery, facing Ama Dablam.',
        'Two days for acclimatization.',
        'Sherpa culture in Namche Bazaar.',
        'Mountain flight to and from Lukla.',
      ],
      maxAltitude: 5545,
      grade: 'Challenging',
      startsAndEnds: 'Kathmandu',
      groupSize: '2–12 people',
      itineraryIntro: '<p>Eleven days on the trail between the two Lukla flights, climbing slowly and coming down fast.</p>',
      itinerary: [
        arrival,
        day('Fly to Lukla (2,860m) & trek to Phakding (2,610m) · 3 hrs', 'An early mountain flight, then a gentle walk beside the Dudh Koshi. In busy months flights may leave from Ramechhap, a 4–5 hour drive from Kathmandu.', 2860),
        day('Trek to Namche Bazaar (3,440m) · 6 hrs', 'Enter Sagarmatha National Park, cross the high Hillary Bridge and climb to the Sherpa capital.', 3440),
        day('Acclimatization day in Namche (3,440m)', 'Walk up to the Everest View Hotel for a first look at Everest, then return to Namche to sleep.', 3880),
        day('Trek to Tengboche (3,860m) · 5–6 hrs', 'Follow the hillside with Ama Dablam ahead, then climb through forest to the monastery.', 3860),
        day('Trek to Dingboche (4,410m) · 5 hrs', 'Pass Pangboche and leave the trees behind for the stone-walled fields of the Imja valley.', 4410),
        day('Acclimatization day in Dingboche (4,410m)', 'Climb part of the way up Nangkartshang ridge for views of Makalu and Lhotse, and rest in the afternoon.', 4800),
        day('Trek to Lobuche (4,940m) · 5 hrs', 'Walk above the Pheriche valley to Thukla, then past the climbers’ memorials to Lobuche.', 4940),
        day('Trek to Gorak Shep (5,164m) & Everest Base Camp (5,364m) · 7–8 hrs', 'Leave your bags at Gorak Shep and follow the Khumbu Glacier to base camp. Return to Gorak Shep for the night.', 5364),
        day('Climb Kala Patthar (5,545m) & trek to Pheriche (4,371m) · 7–8 hrs', 'Climb before dawn for sunrise on Everest, then drop down to thicker air.', 5545),
        day('Trek to Namche Bazaar (3,440m) · 6–7 hrs', 'Back through Tengboche and the rhododendron forest.', 4371),
        day('Trek to Lukla (2,860m) · 6–7 hrs', 'The last day on the trail, and a farewell dinner with your guide and porters.', 3440),
        day('Fly to Kathmandu (1,400m)', 'A morning flight back, with the rest of the day free. It is also a reserve if the weather holds up flights.', 2860, HOTEL, 'B'),
        departure,
      ],
      included: [
        'Airport pickup and drop-off',
        '2 nights in a 3-star hotel in Kathmandu, with breakfast',
        '11 nights in tea houses, with all meals on the trek',
        'Return flights between Kathmandu or Ramechhap and Lukla',
        'Licensed English-speaking guide, and one porter for every 2 trekkers',
        'Sagarmatha National Park and Khumbu Pasang Lhamu permits',
        'First aid kit, oximeter, and insurance for guide and porters',
      ],
      excluded: [...notIncluded('Kathmandu'), 'Extra nights if Lukla flights are delayed'],
      departuresIntro: DEPARTURES_INTRO,
      information: [
        { title: 'Best Time', text: '<p>April, May, October and November have the most settled weather, and the fewest cancelled Lukla flights. Nights above 4,500m are below freezing all year.</p>', points: ['Expedition tents at base camp: April and May.', 'Clearest views: October and November.'] },
        foodAndLodging,
        { title: 'Permits', text: '<p>We arrange every permit. Bring your passport to the briefing in Kathmandu.</p>', points: ['Sagarmatha National Park entry permit.', 'Khumbu Pasang Lhamu municipality permit.'] },
        altitude('5,545m on Kala Patthar', '6,000m'),
      ],
    },
    route: {
      returnsToStart: false,
      stops: [
        stop('Lukla', 2860, 2, [20, 88], 'right', { name: 'Tea house in Phakding', walk: '3 hrs • −250m', description: 'You land in Lukla and walk on to Phakding for the night.', highlights: ['Mountain flight', 'Dudh Koshi river'] }),
        stop('Namche Bazaar', 3440, 3, [26, 62], 'above', { name: 'Tea house in Namche', walk: '6 hrs • +830m', description: 'Two nights in the Sherpa capital, with bakeries and gear shops.', highlights: ['Hillary Bridge', 'First view of Everest'], amenities: ['Twin rooms', 'Shared dining hall', 'Wi-Fi (paid)'] }, { file: 'package-details/sample-stay.webp', caption: 'Namche Bazaar' }),
        stop('Tengboche', 3860, 5, [44, 52], 'below', { name: 'Tea house in Tengboche', walk: '5–6 hrs • +420m', description: 'Beside the best-known monastery of the Khumbu.', highlights: ['Evening prayers', 'Ama Dablam'] }),
        stop('Dingboche', 4410, 6, [62, 44], 'right', { name: 'Tea house in Dingboche', walk: '5 hrs • +550m', description: 'Two nights among stone-walled fields, to get used to the altitude.', highlights: ['Nangkartshang ridge', 'Views of Lhotse'] }),
        stop('Lobuche', 4940, 8, [58, 26], 'above', { name: 'Tea house in Lobuche', walk: '5 hrs • +530m', description: 'A small, cold settlement beside the Khumbu Glacier.', highlights: ['Climbers’ memorials at Thukla'] }, { file: 'about/snowfield.webp', caption: 'Snow on the trail' }),
        stop('Everest Base Camp', 5364, 9, [78, 14], 'right', { name: 'Tea house in Gorak Shep', walk: '7–8 hrs', description: 'You visit base camp in the afternoon and sleep in Gorak Shep.', highlights: ['Khumbu Icefall', 'Everest Base Camp'] }),
        stop('Kala Patthar', 5545, 10, [66, 10], 'above', { name: 'Tea house in Pheriche', walk: '7–8 hrs', description: 'A sunrise climb, then a long way down to Pheriche.', highlights: ['Sunrise on Everest', 'Highest point of the trek'] }),
      ],
    },
    extras: [
      { id: 'porter', name: 'Dedicated Personal Porter (Up to 20 kg)', description: '1 shared porter per 2 trekkers is already included; add an extra private porter.', price: 180, chargeBy: 'FLAT', peoplePerRoom: 2, maxQuantity: null },
      { id: 'helicopter', name: 'Kathmandu to Lukla Helicopter Upgrade (One-Way)', description: 'Skip fixed-wing weather delays with a scenic shared helicopter transfer.', price: 350, chargeBy: 'PERSON', peoplePerRoom: 2, maxQuantity: null },
      { id: 'extra-night', name: 'Extra Night in Kathmandu (3-Star Hotel, B&B)', description: 'Add an extra acclimatization or rest night before or after your trek.', price: 65, chargeBy: 'PERSON', peoplePerRoom: 2, maxQuantity: null },
    ],
    groupPrices: [[1, 1, 1490], [2, 4, 1420], [5, 8, 1350], [9, 12, 1290]],
    departures: [[3, 28, 8], [4, 16, 5], [10, 2, 12], [10, 16, 3, 1590], [11, 6, 10]],
  },
  {
    basics: {
      name: 'Annapurna Base Camp Trek',
      price: 890,
      durationDays: 11,
      seasons: ['APR_MAY', 'SEP_DEC'],
      isFeatured: true,
      mapLocation: { region: 'annapurna', latitude: 28.53, longitude: 83.878 },
    },
    destination: 'nepal',
    activity: 'trekking',
    photo: 'blog/sample-banner.webp',
    details: {
      headline: 'Into a natural amphitheatre of 7,000m peaks',
      overview:
        '<p>The trail to Annapurna Base Camp passes Gurung villages and terraced fields, squeezes through the Modi Khola gorge, and ends in the Annapurna Sanctuary: a high basin with mountains on every side.</p><p>It is a varied trek that stays at moderate altitude for most of the way, with only one night at <strong>4,130m</strong>. It suits fit first-time trekkers.</p>',
      highlights: [
        'Sunrise on Annapurna I (8,091m) from base camp.',
        'Machapuchare, the unclimbed “Fishtail” peak.',
        'Natural hot springs at Jhinu Danda.',
        'Gurung culture in Chhomrong.',
        'Bamboo and rhododendron forest in the Modi Khola gorge.',
        'Lakeside evenings in Pokhara.',
      ],
      maxAltitude: 4130,
      grade: 'Moderate',
      startsAndEnds: 'Kathmandu',
      groupSize: '2–12 people',
      itineraryIntro: '<p>Six days of walking, with a night in Pokhara before and after.</p>',
      itinerary: [
        arrival,
        day('Travel to Pokhara (822m) · 7–8 hrs', 'Take the tourist bus along the Trishuli and Marsyangdi rivers. The evening is free beside Phewa Lake.', 1400, HOTEL, 'B'),
        day('Drive to Jhinu & trek to Chhomrong (2,170m) · 3 hrs', 'Drive up the Modi Khola valley, cross the long suspension bridge near Jhinu and climb to the Gurung village of Chhomrong.', 2170),
        day('Trek to Bamboo (2,310m) · 5 hrs', 'Down stone steps to the river, up to Sinuwa, and into the forest of the gorge.', 2360),
        day('Trek to Deurali (3,230m) · 5 hrs', 'The gorge narrows, with waterfalls on both walls. Pass Himalaya and the Hinku Cave.', 3230),
        day('Trek to Annapurna Base Camp (4,130m) · 5–6 hrs', 'Pass Machapuchare Base Camp (3,700m) and enter the Sanctuary. Arrive in time for sunset.', 4130),
        day('Trek down to Bamboo (2,310m) · 6–7 hrs', 'Watch the first light on Annapurna I, then start the long way down.', 4130),
        day('Trek to Jhinu Danda (1,780m) · 5–6 hrs', 'Back over Sinuwa and Chhomrong, and down to the hot springs beside the river.', 2360),
        day('Drive to Pokhara (822m) · 3–4 hrs', 'A short walk to the road and a drive back to the lake.', 1780, HOTEL, 'B, L'),
        day('Travel to Kathmandu (1,400m) · 7–8 hrs', 'Return to the city by tourist bus.', 1400, HOTEL, 'B'),
        departure,
      ],
      included: [
        'Airport pickup and drop-off',
        '4 nights in 3-star hotels in Kathmandu and Pokhara, with breakfast',
        '6 nights in tea houses, with all meals on the trek',
        'Tourist bus between Kathmandu and Pokhara, and jeep to and from the trail',
        'Licensed English-speaking guide, and one porter for every 2 trekkers',
        'Annapurna Conservation Area permit and TIMS card',
        'First aid kit, and insurance for guide and porters',
      ],
      excluded: notIncluded('Kathmandu and Pokhara'),
      departuresIntro: DEPARTURES_INTRO,
      information: [
        { title: 'Best Time', text: '<p>Spring and autumn are best. The gorge above Deurali has avalanche danger after heavy snow, so winter and early spring trips depend on conditions.</p>', points: ['Rhododendrons in bloom: late March and April.', 'Clearest views: October and November.'] },
        foodAndLodging,
        { title: 'Permits', text: '<p>We arrange every permit. Bring your passport to the briefing in Kathmandu.</p>', points: ['Annapurna Conservation Area (ACAP) permit.', 'TIMS card.'] },
        altitude('4,130m at base camp', '5,000m'),
      ],
    },
    route: {
      returnsToStart: false,
      stops: [
        stop('Pokhara', 822, 2, [14, 84], 'right', { name: HOTEL, walk: '7–8 hrs by bus', description: 'A hotel close to Phewa Lake.', highlights: ['Phewa Lake', 'Free evening'], amenities: ['Wi-Fi', 'Hot shower', 'Breakfast'] }),
        stop('Chhomrong', 2170, 3, [34, 60], 'above', { name: 'Tea house in Chhomrong', walk: '3 hrs', description: 'A Gurung village with Annapurna South above it.', highlights: ['Suspension bridge near Jhinu', 'Gurung culture'] }, { file: 'blog/sample-banner.webp', caption: 'Machapuchare' }),
        stop('Bamboo', 2310, 4, [52, 54], 'below', { name: 'Tea house in Bamboo', walk: '5 hrs', description: 'A clearing deep in the forest of the gorge.', highlights: ['Sinuwa', 'Bamboo forest'] }, { file: 'home/trek-forest-trail.webp', caption: 'Forest trail' }),
        stop('Deurali', 3230, 5, [66, 36], 'right', { name: 'Tea house in Deurali', walk: '5 hrs • +920m', description: 'The last stop before the Sanctuary.', highlights: ['Hinku Cave', 'Waterfalls'] }),
        stop('Annapurna Base Camp', 4130, 6, [70, 14], 'right', { name: 'Tea house at base camp', walk: '5–6 hrs • +900m', description: 'A night in the middle of the Sanctuary. Rooms are often shared in busy months.', highlights: ['Sunset and sunrise on Annapurna I', 'Highest point of the trek'] }),
        stop('Jhinu Danda', 1780, 8, [28, 72], 'below', { name: 'Tea house in Jhinu Danda', walk: '5–6 hrs', description: 'A short walk from the hot springs.', highlights: ['Natural hot springs'] }),
      ],
    },
    groupPrices: [[1, 1, 890], [2, 4, 840], [5, 8, 790], [9, 12, 750]],
    departures: [[3, 30, 10], [4, 20, 7], [10, 5, 12], [10, 21, 2, 940], [11, 12, 9]],
  },
  {
    basics: {
      name: 'Upper Mustang Trek',
      price: 2190,
      durationDays: 13,
      seasons: ['APR_MAY', 'JUN_AUG', 'SEP_DEC'],
      isFeatured: false,
      mapLocation: { region: 'mustang', latitude: 29.1833, longitude: 83.9667 },
    },
    destination: 'nepal',
    activity: 'trekking',
    photo: 'permits/upper-mustang.webp',
    details: {
      headline: 'The walled city of Lo Manthang, beyond the Himalaya',
      overview:
        '<p>Upper Mustang lies north of the main Himalayan range, in a dry land of red cliffs, cave dwellings and Tibetan Buddhist villages. Foreign visitors were first let in during 1992, and it is still a restricted area.</p><p>The trek follows the old salt trading route to <strong>Lo Manthang (3,840m)</strong>, once the capital of the Kingdom of Lo. A free day there leaves time for its monasteries and the caves of Chhoser. Because it sits in the rain shadow, you can also go in the monsoon months.</p>',
      highlights: [
        'Two nights in the walled city of Lo Manthang.',
        'The sky caves at Chhoser.',
        'Monasteries from the 15th century, with their wall paintings.',
        'Desert landscapes and coloured cliffs.',
        'A good choice in June, July and August.',
        'Mountain flights between Pokhara and Jomsom.',
      ],
      maxAltitude: 4010,
      grade: 'Moderate',
      startsAndEnds: 'Kathmandu',
      groupSize: '2–10 people',
      itineraryIntro: '<p>Walk to Lo Manthang along the old trade route, and return to Jomsom by jeep.</p>',
      itinerary: [
        arrival,
        day('Travel to Pokhara (822m) · 7–8 hrs', 'Take the tourist bus to Pokhara, with a free evening beside Phewa Lake.', 1400, HOTEL, 'B'),
        day('Fly to Jomsom (2,720m) & trek to Kagbeni (2,810m) · 3 hrs', 'Fly between Annapurna and Dhaulagiri, then walk up the wide bed of the Kali Gandaki.', 2810),
        day('Trek to Chele (3,050m) · 5–6 hrs', 'Pass the checkpoint into the restricted area, and climb from the river to Chele.', 3050),
        day('Trek to Syangboche (3,800m) · 6–7 hrs', 'Cross several passes above deep canyons, with views back to Nilgiri.', 3850),
        day('Trek to Ghami (3,520m) · 5 hrs', 'Cross the Nyi La (4,010m), the highest point of the trek, and enter Lo proper.', 4010),
        day('Trek to Tsarang (3,560m) · 4–5 hrs', 'Walk past one of the longest mani walls in Nepal to a village with an old fort and a monastery.', 3850),
        day('Trek to Lo Manthang (3,840m) · 5 hrs', 'Climb gently to the ridge where the walled city comes into view.', 3950),
        day('Explore Lo Manthang & the Chhoser caves', 'See the city’s monasteries, then travel up the valley to the cave dwellings at Chhoser.', 3950),
        day('Drive to Jomsom (2,720m) · 7–8 hrs', 'Return the way you came by jeep, on a rough mountain road.', 4010),
        day('Fly to Pokhara (822m)', 'A short morning flight, before the wind rises. The afternoon is free.', 2720, HOTEL, 'B'),
        day('Travel to Kathmandu (1,400m) · 7–8 hrs', 'Return to the city by tourist bus.', 1400, HOTEL, 'B'),
        departure,
      ],
      included: [
        'Airport pickup and drop-off',
        '4 nights in 3-star hotels in Kathmandu and Pokhara, with breakfast',
        '8 nights in tea houses, with all meals on the trek',
        'Return flights between Pokhara and Jomsom',
        'Jeep from Lo Manthang to Jomsom',
        'Licensed English-speaking guide, and one porter for every 2 trekkers',
        'Upper Mustang restricted area permit and Annapurna Conservation Area permit',
        'First aid kit, and insurance for guide and porters',
      ],
      excluded: [...notIncluded('Kathmandu and Pokhara'), 'Entry to monasteries and museums', 'Extra nights if Jomsom flights are delayed'],
      departuresIntro: DEPARTURES_INTRO,
      information: [
        { title: 'Best Time', text: '<p>April to November. The Himalaya keeps most of the monsoon rain away, but flights and roads on the way there can still be delayed. Afternoons are windy, so days start early.</p>', points: ['Warmest and quietest: June to August.', 'Many villagers move south in winter, and tea houses close.'] },
        foodAndLodging,
        { title: 'Permits', text: '<p>Upper Mustang is a restricted area, so you can only go with a licensed guide and a permit arranged by an agency. We need a scan of your passport well before the trip.</p>', points: ['Upper Mustang restricted area permit.', 'Annapurna Conservation Area (ACAP) permit.'] },
        altitude('4,010m on the Nyi La pass, with many nights above 3,500m', '5,000m'),
      ],
    },
    route: {
      returnsToStart: true,
      stops: [
        stop('Jomsom', 2720, 3, [22, 88], 'right', { name: 'Tea house in Kagbeni', walk: '3 hrs • +90m', description: 'You land in Jomsom and walk on to Kagbeni for the night.', highlights: ['Mountain flight', 'Kali Gandaki valley'] }),
        stop('Chele', 3050, 4, [30, 66], 'above', { name: 'Tea house in Chele', walk: '5–6 hrs • +240m', description: 'The first village above the river in the restricted area.', highlights: ['Red cliffs', 'Permit checkpoint'] }),
        stop('Syangboche', 3800, 5, [44, 56], 'below', { name: 'Tea house in Syangboche', walk: '6–7 hrs • +750m', description: 'A few houses below the pass.', highlights: ['Canyon views', 'Nilgiri behind you'] }),
        stop('Nyi La', 4010, 6, [50, 42], 'above', { name: 'Tea house in Ghami', walk: '5 hrs', description: 'You cross the pass in the morning and sleep in Ghami.', highlights: ['Highest point of the trek'] }),
        stop('Tsarang', 3560, 7, [64, 32], 'below', { name: 'Tea house in Tsarang', walk: '4–5 hrs', description: 'A large village with an old fort and a monastery.', highlights: ['Long mani wall', 'Tsarang monastery'] }),
        stop('Lo Manthang', 3840, 8, [80, 16], 'below', { name: 'Tea house in Lo Manthang', walk: '5 hrs • +280m', description: 'Two nights beside the walled city.', highlights: ['Walled city', 'Chhoser caves'] }, { file: 'permits/upper-mustang.webp', caption: 'Painted chorten' }),
      ],
    },
    groupPrices: [[2, 4, 2190], [5, 7, 2090], [8, 10, 1990]],
    departures: [[4, 24, 8], [6, 14, 10, 2090], [8, 9, 10, 2090], [9, 26, 4]],
  },
  {
    basics: {
      name: 'Chitwan Jungle Safari',
      price: 320,
      durationDays: 4,
      seasons: ['JAN_MAR', 'APR_MAY', 'SEP_DEC'],
      isFeatured: false,
      mapLocation: { region: 'chitwan', latitude: 27.58, longitude: 84.493 },
    },
    destination: 'nepal',
    activity: 'jungle-safari',
    photo: 'home/adventure-safari.webp',
    details: {
      headline: 'Rhinos, crocodiles and Tharu villages in the lowlands',
      overview:
        '<p>Chitwan National Park is a UNESCO World Heritage Site of tall grass, sal forest and slow rivers in the south of Nepal. It is one of the best places in Asia to see the <strong>greater one-horned rhinoceros</strong>, and has a small chance of a Bengal tiger.</p><p>You explore by jeep, by dugout canoe and on foot with park-licensed guides. We don’t offer elephant rides. It fits well after a trek, and works for families.</p>',
      highlights: [
        'Jeep safari in search of rhinos, deer and sloth bears.',
        'Canoe trip past marsh mugger and gharial crocodiles.',
        'Morning birdwatching walk with a naturalist.',
        'Tharu village visit and an evening of dance.',
        'No elephant rides.',
      ],
      maxAltitude: null,
      grade: 'Easy',
      startsAndEnds: 'Kathmandu',
      groupSize: '2–12 people',
      itineraryIntro: '<p>Two full days in and around the park, from a base in Sauraha. The order of activities depends on the weather and park rules.</p>',
      itinerary: [
        { ...day('Drive to Sauraha · 5–7 hrs', 'Leave Kathmandu in the morning and follow the Trishuli river down to the plains. Watch the sunset from the bank of the Rapti.', 1400, 'Jungle lodge', 'L, D') },
        { ...day('Canoe trip & jeep safari', 'Drift down the river in a dugout canoe looking for crocodiles and kingfishers. In the afternoon, a jeep takes you deep into the grassland and forest.', 0, 'Jungle lodge'), maxAltitude: null },
        { ...day('Birdwatching, jungle walk & Tharu village', 'Set out at dawn with a naturalist, then visit a Tharu village. After dinner, watch a traditional stick dance.', 0, 'Jungle lodge'), maxAltitude: null },
        { ...day('Drive to Kathmandu · 5–7 hrs', 'Return after breakfast. We can drop you at your hotel, or arrange onward travel to Pokhara or Lumbini.', 1400, '', 'B') },
      ],
      included: [
        'Kathmandu – Sauraha – Kathmandu by tourist bus',
        '3 nights in a jungle lodge, with the meals listed in the itinerary',
        'Shared jeep safari, canoe trip, jungle walk and birdwatching',
        'Park-licensed naturalist guides',
        'Chitwan National Park entry permits',
        'Tharu village visit and culture show',
      ],
      excluded: ['Nepal entry visa', 'International flights', 'Travel insurance', 'Hotel in Kathmandu', 'Drinks, snacks and tips'],
      departuresIntro: DEPARTURES_INTRO,
      information: [
        { title: 'Best Time', text: '<p>October to March is dry and mild. From late January, once the tall grass is cut, animals are easier to see. April and May are hot, but bring wildlife to the water.</p>', points: ['Easiest wildlife viewing: February to April.', 'June to August is hot and wet, and some tracks close.'] },
        { title: 'Food & Lodging', text: '<p>You stay in a lodge with private bathrooms near the park. Meals are Nepali, Indian and simple Western dishes.</p>', points: ['Vegetarian meals are available.', 'Rooms have a fan or air conditioning.'] },
        { title: 'What to Bring', text: '<p>Wildlife notices bright colours, so pack green, brown or grey clothes.</p>', points: ['Long sleeves and trousers.', 'Insect repellent and sunscreen.', 'Binoculars, if you have them.', 'A warm layer for winter mornings.'] },
        { title: 'Safety', text: '<p>Always follow your guide’s instructions: rhinos and sloth bears can be dangerous on foot. Wildlife is wild, so no sighting can be promised.</p>', points: ['Ask your doctor about malaria and other vaccinations.', 'Children must be with an adult on every activity.'] },
      ],
    },
    route: {
      returnsToStart: true,
      stops: [
        stop('Kathmandu', 1400, 1, [80, 22], 'above', { name: 'Not included', description: 'We leave from Kathmandu in the morning.', highlights: ['Morning departure'], amenities: [] }),
        stop('Sauraha', 190, 1, [42, 60], 'above', { name: 'Jungle lodge in Sauraha', walk: '5–7 hrs by road', description: 'Three nights in a lodge at the edge of the park.', highlights: ['Sunset on the Rapti', 'Tharu culture show'], amenities: ['Private bathroom', 'Garden', 'Restaurant'] }),
        stop('Chitwan National Park', 150, 2, [24, 80], 'right', { name: 'Jungle lodge in Sauraha', description: 'You spend the day in the park and return to the lodge at night.', highlights: ['Jeep safari', 'Canoe trip'], amenities: ['Private bathroom', 'Garden', 'Restaurant'] }, { file: 'permits/chitwan.webp', caption: 'River in the forest' }),
      ],
    },
    groupPrices: [[1, 1, 320], [2, 4, 290], [5, 8, 265], [9, 12, 245]],
    departures: [[2, 6, 12], [2, 20, 8], [3, 13, 12], [10, 9, 10], [11, 20, 12]],
  },
  GHOREPANI_POON_HILL,
];
