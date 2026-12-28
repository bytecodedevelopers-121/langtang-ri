/** The edges of Nepal. Matches MapLocationDto in backend/src/modules/package/dto/create-package.dto.ts. */
const LIMITS = { latitude: [26.3, 30.5], longitude: [80, 88.3] } as const;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Reads "28.5300, 83.8780", the way Google Maps copies it. Null if it isn't two numbers. */
export function parseCoordinates(text: string): Coordinates | null {
  const match = /^\s*\(?\s*(-?\d+(?:\.\d+)?)\s*(?:,|\s)\s*(-?\d+(?:\.\d+)?)\s*\)?\s*$/.exec(text);
  return match ? { latitude: Number(match[1]), longitude: Number(match[2]) } : null;
}

export const formatCoordinates = ({ latitude, longitude }: Coordinates): string => `${latitude}, ${longitude}`;

export const isInNepal = ({ latitude, longitude }: Coordinates): boolean =>
  latitude >= LIMITS.latitude[0] && latitude <= LIMITS.latitude[1] && longitude >= LIMITS.longitude[0] && longitude <= LIMITS.longitude[1];
