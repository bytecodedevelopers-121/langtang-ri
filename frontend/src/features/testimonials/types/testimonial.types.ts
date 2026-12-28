/** A written review. */
export interface Testimonial {
  id: string;
  name: string;
  role: string;
  photoUrl: string | null;
  rating: number | null;
  quote: string;
}

export interface VideoTestimonial {
  id: string;
  name: string;
  role: string;
  youtubeId: string;
  /** YouTube Shorts are upright. */
  isPortrait: boolean;
  posterUrl: string;
}

/** What the API returns: a review, a video link, or both. */
export interface ApiTestimonial extends Omit<Testimonial, "quote"> {
  quote: string | null;
  videoUrl: string | null;
}
