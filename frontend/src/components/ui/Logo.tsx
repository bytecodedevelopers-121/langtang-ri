import Image from "next/image";
import { siteConfig } from "@/config/site";

interface LogoProps {
  /** "light" is for photos and dark backgrounds, "red" for light ones. */
  tone?: "light" | "red";
  className?: string;
  preload?: boolean;
}

export function Logo({ tone = "light", className, preload }: LogoProps) {
  return (
    <Image
      src={tone === "red" ? "/images/logos/langtang-ri.png" : "/images/logos/langtang-ri-light.png"}
      alt={siteConfig.name}
      width={929}
      height={310}
      sizes="290px"
      preload={preload}
      className={className}
    />
  );
}
