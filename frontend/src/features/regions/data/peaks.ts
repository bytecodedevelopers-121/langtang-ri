export interface Peak {
  /** Slug of a region in `mapRegions`. */
  region: string;
  name: string;
  /** Metres. */
  elevation: number;
  latitude: number;
  longitude: number;
}

/** The best-known summit of each mountain region. */
export const peaks: Peak[] = [
  { region: "api-saipal", name: "Api", elevation: 7132, latitude: 30.004, longitude: 80.928 },
  { region: "dolpo", name: "Kanjiroba", elevation: 6883, latitude: 29.373, longitude: 82.641 },
  { region: "dhorpatan", name: "Dhaulagiri I", elevation: 8167, latitude: 28.697, longitude: 83.493 },
  { region: "mustang", name: "Nilgiri North", elevation: 7061, latitude: 28.69, longitude: 83.7464 },
  { region: "annapurna", name: "Annapurna I", elevation: 8091, latitude: 28.5961, longitude: 83.8203 },
  { region: "manaslu", name: "Manaslu", elevation: 8163, latitude: 28.5497, longitude: 84.5597 },
  { region: "langtang", name: "Langtang Lirung", elevation: 7227, latitude: 28.2572, longitude: 85.5158 },
  { region: "rolwaling", name: "Gauri Shankar", elevation: 7134, latitude: 27.9667, longitude: 86.336 },
  { region: "everest", name: "Everest", elevation: 8849, latitude: 27.9881, longitude: 86.925 },
  { region: "makalu", name: "Makalu", elevation: 8485, latitude: 27.8897, longitude: 87.0886 },
  { region: "kanchenjunga", name: "Kanchenjunga", elevation: 8586, latitude: 27.7025, longitude: 88.1475 },
];
