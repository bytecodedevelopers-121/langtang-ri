import "server-only";
import { getPackages } from "@/features/packages/api/get-packages";
import { otherPlaces } from "../data/places";
import type { PlaceWeather } from "../types/weather.types";
import { getWeather } from "./get-weather";

const CARDS = 12;
/** However many packages have a place, a few others always follow. */
const MIN_OTHERS = 4;

const nameOf = (place: string) => place.trim().toLowerCase();

function shuffled<T>(items: T[]): T[] {
  const list = [...items];
  for (let last = list.length - 1; last > 0; last--) {
    const pick = Math.floor(Math.random() * (last + 1));
    [list[last], list[pick]] = [list[pick]!, list[last]!];
  }
  return list;
}

/** The places ticked "Show on the home page" in the packages, in the packages' order, then a random choice of others. */
export async function getHomeWeather(): Promise<PlaceWeather[]> {
  const chosen = (await getPackages()).flatMap(({ weather }) => (weather?.showOnHome ? [weather] : []));
  // Two packages can share a place.
  const first = chosen.filter(({ place }, index) => chosen.findIndex((other) => nameOf(other.place) === nameOf(place)) === index);
  const taken = new Set(first.map(({ place }) => nameOf(place)));
  const others = otherPlaces.filter(({ place }) => !taken.has(nameOf(place)));

  // All are asked for in a fixed order and shuffled afterwards, so that the answer can be cached.
  const weather = await getWeather([...first, ...others]);
  const isFirst = ({ place }: PlaceWeather) => taken.has(nameOf(place));
  const top = weather.filter(isFirst);
  return [...top, ...shuffled(weather.filter((item) => !isFirst(item))).slice(0, Math.max(MIN_OTHERS, CARDS - top.length))];
}
