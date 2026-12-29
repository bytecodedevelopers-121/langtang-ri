import { ArrowRight, BedDouble, Clock, Flag, Mountain, TrendingDown, TrendingUp, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { useWatch, type Control } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { routeOfDay } from "@/lib/dayRoute";
import type { PackageDay, PackageRoute } from "@/types/package";
import { cn } from "@/utils";

const metres = (altitude: number) => `${altitude.toLocaleString("en-US")}m`;

function Fact({ icon: Icon, children }: { icon: typeof Clock; children: ReactNode }) {
  return <span className="inline-flex items-center gap-1"><Icon aria-hidden="true" className="h-3.5 w-3.5 text-gray-400" />{children}</span>;
}

interface ItineraryDayTitleProps {
  control: Control<{ itineraryIntro: string; itinerary: PackageDay[] }>;
  index: number;
  isLast: boolean;
}

/** A folded day. It follows the typing by itself, so that the other days don't have to. */
export function ItineraryDayTitle({ control, index, isLast }: ItineraryDayTitleProps) {
  const [title, accommodation, meals, maxAltitude] = useWatch({
    control,
    name: [`itinerary.${index}.title`, `itinerary.${index}.accommodation`, `itinerary.${index}.meals`, `itinerary.${index}.maxAltitude`],
  });
  return (
    <span className="flex items-center gap-3">
      <span className={cn("grid h-9 w-11 shrink-0 place-content-center rounded-lg text-center leading-none", index === 0 || isLast ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-700")}>
        <span className="block text-[9px] font-medium uppercase opacity-80">Day{" "}</span>
        <span className="block text-sm font-bold tabular-nums">{index + 1}</span>
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 font-medium break-words text-gray-900">{title?.trim() || <span className="font-normal text-gray-400">No title yet</span>}</span>
          {index === 0 && <Badge label="Start" variant="green" size="sm" />}
          {isLast && index > 0 && <Badge label="End" variant="gray" size="sm" />}
        </span>
        {(accommodation || meals || maxAltitude) && (
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500">
            {maxAltitude ? <Fact icon={Mountain}>{metres(maxAltitude)}</Fact> : null}
            {accommodation && <Fact icon={BedDouble}>{accommodation}</Fact>}
            {meals && <Fact icon={Utensils}>{meals}</Fact>}
          </span>
        )}
      </span>
    </span>
  );
}

/** Where the day goes, from the saved route map. It is changed there, so that nothing has to be typed twice. */
export function ItineraryDayRoute({ route, day, onOpenRoute }: { route: PackageRoute | null; day: number; onOpenRoute: () => void }) {
  const leg = routeOfDay(route, day);
  const edit = <Button variant="ghost" size="sm" onClick={onOpenRoute} className="shrink-0 px-0 text-indigo-700 max-sm:w-full max-sm:justify-start sm:px-3">{leg ? "Edit on route map" : "Open route map"}</Button>;
  if (!leg) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs text-gray-500">
        No stop on the route map for this day.{edit}
      </div>
    );
  }
  const { from, to, climb } = leg;
  const isRest = from?.name === to.name;
  const photo = to.stay.photos[0];
  /** Such as "6 hrs • +920m". */
  const saysClimb = /\d\s?m\b/.test(to.stay.walk);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-indigo-50/60 px-3 py-2">
      {photo && <img src={photo.url} alt="" loading="lazy" className="h-10 w-14 rounded object-cover" />}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-gray-900">
          {isRest || !from ? <Flag aria-hidden="true" className="h-3.5 w-3.5 text-indigo-600" /> : <>{from.name}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-indigo-600" /></>}
          {isRest ? `Stay in ${to.name}` : to.name}
        </p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-gray-600">
          <Fact icon={Mountain}>{metres(to.altitude)}</Fact>
          {to.stay.walk && <Fact icon={Clock}>{to.stay.walk}</Fact>}
          {climb !== null && climb !== 0 && !saysClimb && <Fact icon={climb > 0 ? TrendingUp : TrendingDown}>{climb > 0 ? "Up" : "Down"} {metres(Math.abs(climb))}</Fact>}
        </p>
      </div>
      {edit}
    </div>
  );
}
