export interface Destination {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DestinationFormValues {
  name: string;
  tagline: string | null;
  imageUrl: string | null;
  isActive?: boolean;
}
