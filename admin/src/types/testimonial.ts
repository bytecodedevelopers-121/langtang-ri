export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string | null;
  rating: number | null;
  photoUrl: string | null;
  videoUrl: string | null;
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
  isActive?: boolean;
}
