export type WeatherKind = "clear" | "partly-cloudy" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export interface PlaceWeather {
  place: string;
  temperature: number;
  isDay: boolean;
  kind: WeatherKind;
  label: string;
}

export interface WeatherPlace {
  place: string;
  latitude: number;
  longitude: number;
  /** Metres. */
  elevation: number;
}
