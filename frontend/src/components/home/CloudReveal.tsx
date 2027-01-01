"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** `clear` is also what shows without JavaScript, with reduced motion, or when the page opens on this section. */
type Stage = "clear" | "covered" | "parting";

/** Each cloud covers most of the box from its side. The back pair is slower, which gives depth. */
const CLOUDS = [
  { side: "left", place: "right-[4%] top-[-34%] h-[170%]", photo: "object-bottom", seconds: 4.4 },
  { side: "right", place: "left-[4%] top-[-20%] h-[170%]", photo: "object-top", seconds: 4.4 },
  { side: "left", place: "right-[20%] top-[-10%] h-[140%]", photo: "object-top", seconds: 3.4 },
  { side: "right", place: "left-[20%] top-[-26%] h-[140%]", photo: "object-bottom", seconds: 3.4 },
] as const;

/** They slide first and only fade near the end, so that they are seen to part. */
const slideOut = (seconds: number) => {
  const move = `${seconds}s cubic-bezier(0.5, 0, 0.2, 1)`;
  return `translate ${move}, scale ${move}, opacity ${seconds * 0.45}s ease-in ${seconds * 0.3}s`;
};

interface CloudRevealProps {
  className?: string;
  /** The photo behind the clouds. */
  background: ReactNode;
  children: ReactNode;
}

/** Hides its content behind clouds that part, once, when it is scrolled to. Thin cloud then keeps drifting past. */
export function CloudReveal({ className, background, children }: CloudRevealProps) {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("clear");
  const covered = stage === "covered";
  const parting = stage === "parting";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let isCovered = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!isCovered) {
          // Already on screen: covering it now would only flash.
          if (entry.isIntersecting) return observer.disconnect();
          isCovered = true;
          setStage("covered");
        } else if (entry.intersectionRatio >= 0.4) {
          setStage("parting");
          observer.disconnect();
        }
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} data-clouds={stage} className={cn("relative isolate overflow-hidden", className)}>
      <div className={cn("absolute inset-0 -z-10", covered && "scale-110", parting && "transition-transform duration-[5000ms] ease-out")}>{background}</div>

      {/* Two copies side by side: moving by one of them loops without a jump. */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 -z-10 flex h-[80%] w-max opacity-75 motion-safe:animate-cloud-drift">
        {[0, 1].map((copy) => (
          <Image key={copy} src="/images/home/clouds/drift.webp" alt="" width={1600} height={460} unoptimized className="h-full w-auto max-w-none" />
        ))}
      </div>

      <div className={cn("flex flex-col items-center", covered && "translate-y-6 opacity-0", parting && "transition-[translate,opacity] delay-[1100ms] duration-[1400ms] ease-out")}>
        {children}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className={cn("absolute inset-0 bg-[#ecdce4]", covered ? "opacity-90" : "opacity-0", parting && "transition-opacity duration-[1500ms] ease-in-out")} />
        {CLOUDS.map(({ side, place, photo, seconds }, index) => (
          <div
            key={index}
            style={parting ? { transition: slideOut(seconds) } : undefined}
            className={cn(
              "absolute aspect-[11/8] min-w-full",
              place,
              covered ? "opacity-100 will-change-transform" : cn("scale-125 opacity-0", side === "left" ? "-translate-x-[90%]" : "translate-x-[90%]"),
            )}
          >
            <Image src="/images/home/clouds/bank.webp" alt="" fill unoptimized className={cn("object-cover", photo, side === "right" && "-scale-x-100")} />
          </div>
        ))}
      </div>
    </div>
  );
}
