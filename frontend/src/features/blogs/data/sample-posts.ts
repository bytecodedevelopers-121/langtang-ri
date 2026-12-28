import type { BlogArticle, BlogPost } from "../types/blog.types";

const post = (title: string, date: string, image: 1 | 2 | 3, readingMinutes: number, ...categories: string[]): BlogPost => ({
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
  title,
  abstract: "",
  date,
  image: `/images/home/blog-${image}.webp`,
  readingMinutes,
  isFeatured: false,
  categories,
});

/** Newest first. The first is the article in the design. */
export const samplePosts: BlogPost[] = [
  { ...post("Best Time to Visit Nepal in 2027: Month by Month Guide", "2026-11-07", 1, 3, "Weather & Seasons", "Trekking Guides"), slug: "best-time-to-visit-nepal", image: "/images/blog/sample-banner.webp" },
  post("What to pack for your first tea house trek", "2026-07-10", 1, 4, "Packing & Safety"),
  post("Finding quiet trails in the Langtang valley", "2026-07-10", 2, 5, "Trekking Guides"),
  post("A day in the life of a trekking guide", "2026-07-09", 3, 3, "Culture & Festivals"),
  post("Trekking permits in Nepal, explained", "2026-06-28", 2, 4, "Permits & Costs"),
  post("How to walk safely at high altitude", "2026-06-15", 3, 6, "Packing & Safety"),
  post("Trekking in the monsoon: where it still works", "2026-05-30", 1, 4, "Weather & Seasons"),
  post("Celebrating Dashain in a mountain village", "2026-05-12", 2, 5, "Culture & Festivals"),
  post("What a trek really costs, day by day", "2026-04-26", 3, 4, "Permits & Costs"),
  post("Everest Base Camp or Annapurna Circuit?", "2026-04-08", 1, 6, "Trekking Guides"),
  post("Getting fit for your first Himalayan trek", "2026-03-19", 3, 5, "Trekking Guides"),
  post("Tea house manners: a short guide", "2026-03-02", 2, 2, "Culture & Festivals"),
];

const bestTime = `
<p>Best time to visit Nepal in 2027? Find out the best months for trekking, mountain views, culture and wildlife. Nepal changes a great deal through the year. Some months bring bright blue skies, snow-capped mountains and rhododendron forests; others bring rain, lush greenery and quieter trails.</p>
<p>From the Everest Base Camp Trek and the Annapurna Circuit to the culture of Kathmandu, the lakes of Pokhara and the wildlife of Chitwan, there is something for almost everyone. The weather, altitude and roads all play a part in when to go.</p>
<h2>What is the best time to visit Nepal in 2027?</h2>
<p>Most people find October and November the best months for trekking and mountain views. March and April are also a great time, with spring blossom and warmer days. Winter and the monsoon can still be rewarding if you pick the right place.</p>
<h2>Quick answers</h2>
<p>It depends on what you want to see in Nepal.</p>
<ul>
<li>Best overall months: October and November, for trekking routes, mountain views and culture.</li>
<li>Best spring months: March and April, for rhododendrons and longer days.</li>
<li>Best for quieter low-altitude trips: December, January and February.</li>
<li>Best for lush greenery: June, July and August, although it can be very rainy.</li>
<li>Best for wildlife safaris: October to March, depending on the park.</li>
</ul>
<p>There are five common seasons in Nepal:</p>
<ol><li>Spring – March to May</li><li>Summer – June to August</li><li>Monsoon – mainly June to September</li><li>Autumn – September to November</li><li>Winter – December to February</li></ol>
<h2>Best time to visit Nepal by season</h2>
<h3>1. Spring (March to May)</h3>
<p>Spring is one of the most popular times to go trekking. Temperatures rise, the days grow longer and the hills become more colourful. March can still be cold higher up, and May is warmer with more cloud before the monsoon.</p>
<h3>2. Summer and monsoon (June to September)</h3>
<p>Most of Nepal has regular rain. Trails can be muddy and slippery, and flights can be delayed. Parts of Mustang lie in a rain shadow and can still be good for trekking.</p>
<h3>3. Autumn (September to November)</h3>
<p>Skies are often clear and the temperature is comfortable. Dashain and Tihar usually fall in this season. It is also the busiest time, so book early.</p>
<h3>4. Winter (December to February)</h3>
<p>High passes can be blocked by snow and some lodges close. Lower treks, Kathmandu, Pokhara and Chitwan are all good choices.</p>
<h2>Nepal month by month</h2>
<p>This is a general guide and cannot be guaranteed for specific dates in 2027.</p>
<h3>January – Peaceful travels and winter views</h3>
<p>One of the coldest months. Good for sightseeing in Kathmandu, lake walks in Pokhara and wildlife in Chitwan. Pack warm clothing.</p>
<h3>April – Flower power</h3>
<p>One of the best months for trekking, with rhododendrons in bloom and long days. Book popular services early.</p>
<h3>July – Green and rainy</h3>
<p>The middle of the monsoon. Be flexible with your plans, and check roads and flights before you travel.</p>
<h3>October – One of the best times to visit</h3>
<p>The monsoon has usually ended, the skies are often clear and most trekking routes are open.</p>`;

const placeholder = `
<p>This is a sample article. It shows how a post looks until the first real one is published in the admin, under Blogs.</p>
<h2>A main heading</h2>
<p>Main headings are listed in the Blog Content box, so readers can jump straight to the part they need.</p>
<h3>A smaller heading</h3>
<ul><li>Lists, links, photos and tables all work.</li><li>Write in the editor and the page follows this style.</li></ul>
<h2>Another main heading</h2>
<p>Add a thumbnail for the list and a wide banner for the top of the article.</p>`;

export function sampleArticle(item: BlogPost): BlogArticle {
  const isDesign = item === samplePosts[0];
  return {
    ...item,
    html: isDesign ? bestTime : placeholder,
    headings: [],
    authors: isDesign ? ["Mahim Kunwar"] : [],
    banner: isDesign ? "/images/blog/sample-banner.webp" : item.image,
    updatedAt: item.date,
    metaTitle: "",
    metaDescription: "",
  };
}
