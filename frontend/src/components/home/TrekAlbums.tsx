import { Container } from "@/components/ui/Container";
import { getAlbums } from "@/features/albums/api/get-albums";
import { AlbumCarousel } from "./AlbumCarousel";

export async function TrekAlbums() {
  const albums = await getAlbums();
  if (albums.length === 0) return null;

  return (
    <section id="albums" className="py-10">
      <Container>
        <AlbumCarousel albums={albums} />
      </Container>
    </section>
  );
}
