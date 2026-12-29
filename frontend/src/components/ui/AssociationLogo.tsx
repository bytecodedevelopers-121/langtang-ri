import Image from "next/image";
import type { Association } from "@/features/site-pages/types/home.types";

/** Scaled to the height of its row, whatever its shape. `className` sets the height and the most width. */
export function AssociationLogo({ item: { name, image, link }, className }: { item: Association; className: string }) {
  const logo = <Image src={image} alt={name} width={188} height={48} className={`w-auto object-contain ${className}`} />;
  if (!link) return logo;
  const isElsewhere = link.startsWith("https://");
  return <a href={link} {...(isElsewhere && { target: "_blank", rel: "noopener noreferrer" })} className="block">{logo}</a>;
}
