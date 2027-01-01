export type TrekAlbumStatus = "NEW" | "PUBLISHED" | "HIDDEN";

export const TREK_ALBUM_STATUSES = {
  NEW: { label: "To review", variant: "blue" },
  PUBLISHED: { label: "On the website", variant: "green" },
  HIDDEN: { label: "Hidden", variant: "gray" },
} as const satisfies Record<TrekAlbumStatus, { label: string; variant: string }>;

export interface TrekAlbum {
  id: string;
  name: string;
  country: string | null;
  trekName: string;
  /** YYYY-MM */
  trekMonth: string | null;
  story: string;
  status: TrekAlbumStatus;
  ipAddress: string | null;
  createdAt: string;
  photos: { id: string; url: string; caption: string | null }[];
}
