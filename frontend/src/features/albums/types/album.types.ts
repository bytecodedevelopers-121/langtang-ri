export interface TrekAlbum {
  id: string;
  trek: string;
  author: string;
  avatar?: string;
  country: string | null;
  /** YYYY-MM or YYYY-MM-DD */
  date: string | null;
  story: string;
  /** The first photo is the cover. */
  photos: AlbumPhoto[];
}

export interface AlbumPhoto {
  src: string;
  caption?: string | null;
}
