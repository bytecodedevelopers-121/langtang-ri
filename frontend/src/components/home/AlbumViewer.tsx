import { PhotoViewer } from "@/components/ui/PhotoViewer";
import type { TrekAlbum } from "@/features/albums/types/album.types";

export function AlbumViewer({ album, onClose }: { album: TrekAlbum; onClose: () => void }) {
  return (
    <PhotoViewer
      label={`Photos from ${album.trek} by ${album.author}`}
      photos={album.photos.map(({ src, caption }, index) => ({ src, title: album.trek, caption, alt: caption || `${album.trek}, photo ${index + 1}` }))}
      onClose={onClose}
    />
  );
}
