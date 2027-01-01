import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { HomeSections } from "@/features/site-pages/types/home.types";
import { getHomeWeather } from "@/features/weather/api/get-home-weather";
import { WeatherCarousel } from "./WeatherCarousel";

export async function WeatherUpdates({ heading }: HomeSections["weather"]) {
  const places = await getHomeWeather();
  if (places.length === 0) return null;

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kathmandu",
  }).format(new Date());

  return (
    <section id="weather" className="bg-linear-to-b from-white to-blush pt-10 pb-9">
      <Container>
        <SectionHeading title={heading} />
        <WeatherCarousel places={places} today={today} />
      </Container>
    </section>
  );
}
