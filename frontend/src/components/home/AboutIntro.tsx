import { Handshake, Shovel, UserRound } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/routes";

const highlights = [
  { icon: Shovel, title: "100+ Treks Completed", text: "Across the Himalayas" },
  { icon: UserRound, title: "Trained Guides", text: "Local and experienced" },
  { icon: Handshake, title: "Friendly Environment", text: "Small, welcoming groups" },
];

export function AboutIntro() {
  return (
    <section id="about" className="py-10">
      <Container className="grid items-center gap-12 lg:grid-cols-[493fr_727fr] lg:gap-[99px]">
        <div className="relative aspect-[493/698] w-full max-w-[493px] overflow-hidden rounded-[20px] max-lg:mx-auto">
          <Image src="/images/home/about-trekkers.webp" alt="Three trekkers with backpacks crossing a stony riverbed below pine forest" fill sizes="(min-width: 540px) 493px, 92vw" className="object-cover" />
          <p className="absolute top-[27px] right-7 w-[152px] rounded-[10px] border border-brand bg-blush py-5 text-center font-serif text-xl leading-[27px] font-semibold shadow-card">
            <span className="block font-display text-4xl leading-9 font-normal text-brand">12</span> Years Experience
          </p>
        </div>
        <div>
          <h2 className="font-display text-4xl text-ink md:text-5xl">About Us</h2>
          <div className="mt-8 space-y-[26px] leading-[26px] tracking-[0.025em]">
            <p>
              Since 1991, we have been designing fully customizable trekking and tour packages tailored to our clients’ interests, preferences, and travel needs. With decades of experience in the tourism industry, we specialize in creating memorable travel experiences across Nepal, Bhutan, Tibet, and India, combining adventure, cultural exploration, and natural beauty.
            </p>
            <p>
              Born from a deep love for the Himalayas, Langtang Ri Trekking is committed to offering unforgettable journeys through Nepal’s majestic landscapes. As seasoned travel experts, we craft exceptional trekking experiences that immerse you in the breathtaking nature, vibrant culture, and hidden trails of this incredible country.
            </p>
          </div>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="grid size-[60px] place-items-center rounded-full bg-blush text-brand"><Icon aria-hidden="true" strokeWidth={1.75} /></span>
                <h3 className="mt-4 font-display text-xl font-light text-ink">{title}</h3>
                <p className="mt-1 text-ink">{text}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href={routes.about} arrow className="mt-10">Know More</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
