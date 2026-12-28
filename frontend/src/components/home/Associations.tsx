import Image from "next/image";
import { Container } from "@/components/ui/Container";

const partners = [
  { name: "Government of Nepal", file: "nepal-government", width: 55, height: 48 },
  { name: "Nepal Mountaineering Association", file: "nma", width: 57, height: 48 },
  { name: "Nepal Tourism Board", file: "ntb", width: 47, height: 48 },
  { name: "Trekking Agencies’ Association of Nepal", file: "taan", width: 36, height: 48 },
  { name: "Tripadvisor", file: "tripadvisor", width: 188, height: 40 },
  { name: "Lonely Planet", file: "lonely-planet", width: 84, height: 48 },
  { name: "Pacific Asia Travel Association, Nepal Chapter", file: "pata", width: 74, height: 43 },
];

export function Associations() {
  return (
    <section aria-labelledby="associations-title" className="bg-blush py-10">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-center">
        <h2 id="associations-title" className="font-serif text-2xl font-semibold text-ink lg:w-[274px] lg:shrink-0 lg:border-r lg:border-slate-300 lg:py-[18px] lg:pr-16">
          We are associated with
        </h2>
        <ul className="flex flex-wrap items-center gap-x-[46px] gap-y-6">
          {partners.map(({ name, file, width, height }) => (
            <li key={file}><Image src={`/images/logos/${file}.webp`} alt={name} width={width} height={height} /></li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
