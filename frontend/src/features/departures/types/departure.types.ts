export interface Departure {
  id: string;
  tripSlug: string;
  tripName: string;
  days: number;
  /** YYYY-MM-DD */
  startDate: string;
  endDate: string;
  /** Per person, in US dollars. */
  price: number;
  spotsLeft: number;
}
