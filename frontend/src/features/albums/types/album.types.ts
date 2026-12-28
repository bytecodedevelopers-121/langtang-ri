export interface TrekAlbum {
  id: string;
  trek: string;
  author: string;
  avatar?: string;
  country: string;
  /** YYYY-MM-DD */
  date: string;
  story: string;
  /** The first photo is the cover. */
  photos: string[];
}
