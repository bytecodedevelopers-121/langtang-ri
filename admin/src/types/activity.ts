export interface Activity {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityFormValues {
  name: string;
  imageUrl: string | null;
  isActive?: boolean;
}
