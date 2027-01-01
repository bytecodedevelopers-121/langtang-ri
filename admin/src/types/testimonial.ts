export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string | null;
  rating: number | null;
  photoUrl: string | null;
  videoUrl: string | null;
  packageId: string | null;
  /** The trip it is about. Null when it is about the company. */
  package: { id: string; name: string } | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TestimonialFormValues {
  name: string;
  role: string;
  quote: string | null;
  rating: number | null;
  photoUrl: string | null;
  videoUrl: string | null;
  packageId: string | null;
  isActive?: boolean;
}
