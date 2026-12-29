import { cn } from "@/lib/utils";

/** From this few on, the number is a warning. */
const FEW = 3;

/** How many more people can join a group departure. */
export function SeatsLeft({ count, className }: { count: number; className?: string }) {
  const color = count === 0 ? "bg-line text-body" : count <= FEW ? "bg-[#ffe8cd] text-[#9a4a06]" : "bg-[#d6ffec] text-[#25682a]";
  return (
    <span className={cn("inline-block rounded-full px-3 py-1 text-xs whitespace-nowrap", color, className)}>
      {count === 0 ? "Sold Out" : `${count <= FEW ? "Only " : ""}${count} ${count === 1 ? "seat" : "seats"} left`}
    </span>
  );
}
