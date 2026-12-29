import type { TrekAlbum } from "../types/album.types";

const file = (name: string) => `/images/home/${name}.webp`;
const img = (name: string) => ({ src: file(name) });
const [everest, annapurna, amaDablam] = [img("album-0"), img("album-4"), img("album-8")];
const extras = [img("trek-suspension-bridge"), img("trek-forest-trail")];

export const sampleAlbums: TrekAlbum[] = [
  {
    id: "everest-panorama",
    trek: "Everest Panorama Trek",
    author: "Elena Rostova",
    avatar: file("album-3"),
    country: "Switzerland",
    date: "2026-10-01",
    story:
      "Crisp autumn mornings above Namche Bazaar, prayer flags fluttering at Tengboche Monastery, and our first golden sunrise over Ama Dablam.",
    photos: [everest, annapurna, amaDablam, ...extras],
  },
  {
    id: "annapurna-base-camp",
    trek: "Annapurna Base Camp",
    author: "Marcus & Hannah Weber",
    avatar: file("album-7"),
    country: "Germany",
    date: "2026-11-01",
    story:
      "Stepping into the glacial amphitheatre of Annapurna Sanctuary surrounded by 7,000m peaks, followed by warm rhododendron tea houses.",
    photos: [annapurna, everest, amaDablam, ...extras],
  },
  {
    id: "ama-dablam",
    trek: "Ama Dablam Expedition",
    author: "Liam O’Connor",
    avatar: file("album-10"),
    country: "Ireland",
    date: "2026-10-01",
    story:
      "Three weeks of technical ridge climbing, fixed-line ascents above Camp II, and unforgettable camaraderie with our high-altitude team.",
    photos: [amaDablam, everest, annapurna, ...extras],
  },
  {
    id: "langtang-valley",
    trek: "Langtang Valley Trek",
    author: "Sample Trekker",
    country: "Nepal",
    date: "2026-04-01",
    story: "Sample story. Yak pastures, glacier views and fresh cheese at Kyanjin Gompa after a week on the trail.",
    photos: [extras[0]!, everest, annapurna, amaDablam, extras[1]!],
  },
  {
    id: "poon-hill",
    trek: "Ghorepani Poon Hill",
    author: "Sample Trekker",
    country: "Nepal",
    date: "2026-03-01",
    story: "Sample story. An early climb by torchlight, then sunrise across the whole Annapurna range.",
    photos: [extras[1]!, annapurna, everest, amaDablam, extras[0]!],
  },
];
