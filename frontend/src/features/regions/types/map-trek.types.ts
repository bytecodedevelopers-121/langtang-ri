/** A package shown as a pin on the hero map. */
export interface MapTrek {
  slug: string;
  name: string;
  days: number;
  /** US dollars, per person. */
  price: number;
  /** Slug of its region in `mapRegions`. */
  region: string;
  /** Position in the units of `MAP_VIEW_BOX`. */
  x: number;
  y: number;
}
