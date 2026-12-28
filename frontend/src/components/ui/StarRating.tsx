import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({ rating, className, starClassName }: { rating: number; className?: string; starClassName?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("flex gap-1", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} aria-hidden="true" className={cn("size-4", star <= Math.round(rating) ? "fill-current" : "opacity-30", starClassName)} />
      ))}
    </span>
  );
}
