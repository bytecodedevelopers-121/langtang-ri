import Image from "next/image";
import { Container } from "@/components/ui/Container";

const photo = "relative overflow-hidden rounded-[10px] bg-line";

export function OurStory() {
  return (
    <section className="py-10">
      <Container className="grid items-center gap-12 lg:grid-cols-[660fr_562fr] lg:gap-[98px]">
        <div>
          <h2 className="max-w-[520px] font-display text-4xl leading-[1.22] text-ink md:text-5xl">Unforgettable travel experiences</h2>
          <div className="mt-6 space-y-[26px] leading-[26px] tracking-[0.01em] text-ink">
            <p>
              Since 1991, we have been designing fully customizable trekking and tour packages tailored to our clients’ interests, preferences, and travel needs. With decades of experience in the tourism industry, we specialize in creating memorable travel experiences across Nepal, Bhutan, Tibet, and India, combining adventure, cultural exploration, and natural beauty.
            </p>
            <p>
              Our experienced team is committed to providing personalized services, professional guidance, and carefully planned itineraries to ensure every journey is comfortable, enjoyable, and unforgettable. Whether you are seeking challenging Himalayan treks, cultural tours, spiritual journeys, or scenic holidays, we strive to turn your travel dreams into reality through quality service and responsible tourism.
            </p>
            <p>
              At Langtang Ri, we believe in more than just travel—we believe in creating memories that last a lifetime. Whether you’re seeking the thrill of trekking in the rugged terrains, exploring vibrant local cultures, or simply basking in the serene beauty of the mountains, we are here to turn your dreams into reality. Join us and discover the timeless allure of the Himalayas through the eyes of those who call it home.
            </p>
          </div>
        </div>
        <div className="grid h-[min(428px,76vw)] grid-cols-[239fr_299fr] grid-rows-2 gap-3 sm:gap-6">
          <div className={photo}>
            <Image src="/images/about/trekker-valley.webp" alt="Trekker with a large backpack below snowy peaks" fill sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
          </div>
          <div className={`${photo} row-span-2`}>
            <Image src="/images/about/trekker-moorland.webp" alt="Hiker in a blue jacket crossing open grassland" fill sizes="(min-width: 1024px) 300px, 55vw" className="object-cover" />
          </div>
          <div className={photo}>
            <Image src="/images/about/trekker-hillside.webp" alt="Hiker climbing a green hillside towards pine trees" fill sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
          </div>
        </div>
      </Container>
    </section>
  );
}
