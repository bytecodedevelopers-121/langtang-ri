export interface TeamMember {
  id: string;
  name: string;
  position: string;
  bio: string | null;
  photoUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TeamMemberFormValues {
  name: string;
  position: string;
  bio: string | null;
  photoUrl: string | null;
  isActive?: boolean;
}
