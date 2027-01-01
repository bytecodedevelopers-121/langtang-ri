import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DetailList } from "@/components/ui/DetailList";
import { Drawer } from "@/components/ui/Drawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDeleteTrekAlbum, useDeleteTrekAlbumPhoto, useSetTrekAlbumStatus, useTrekAlbum } from "@/hooks/queries/useTrekAlbums";
import { usePermission } from "@/hooks/usePermission";
import { getErrorMessage } from "@/lib/apiError";
import { formatDateTime, formatMonth } from "@/lib/formatDate";
import { TREK_ALBUM_STATUSES } from "@/types/trekAlbum";

/** One album, to check before it goes on the website. */
export function TrekAlbumDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, error } = useTrekAlbum(id);
  const album = data?.data;
  const canEdit = usePermission("update:album");
  const canDelete = usePermission("delete:album");
  const setStatus = useSetTrekAlbumStatus();
  const deletePhoto = useDeleteTrekAlbumPhoto();
  const deleteAlbum = useDeleteTrekAlbum();
  const failed = [setStatus, deletePhoto, deleteAlbum].find((mutation) => mutation.isError);
  // A photo's id, or "album" for all of it.
  const [deleting, setDeleting] = useState("");

  return (
    <>
      <Drawer
        // Escape closes the question first.
        isOpen={!!id}
        onClose={() => !deleting && onClose()}
        size="xl"
        title={album?.trekName ?? "Album"}
        footer={
          album && (
            <div className="flex flex-wrap gap-2">
              {canEdit && album.status !== "PUBLISHED" && (
                <Button isLoading={setStatus.isPending} onClick={() => setStatus.mutate({ id, status: "PUBLISHED" })}>Publish</Button>
              )}
              {canEdit && album.status !== "HIDDEN" && (
                <Button variant="outline" isLoading={setStatus.isPending} onClick={() => setStatus.mutate({ id, status: "HIDDEN" })}>
                  {album.status === "NEW" ? "Don't publish" : "Take off the website"}
                </Button>
              )}
              {canDelete && <Button variant="ghost" className="ml-auto text-red-600 hover:bg-red-50" onClick={() => setDeleting("album")}>Delete album</Button>}
            </div>
          )
        }
      >
        {error ? (
          <Alert variant="error" message={getErrorMessage(error)} />
        ) : album ? (
          <div className="space-y-5">
            {failed && <Alert variant="error" message={getErrorMessage(failed.error)} onClose={failed.reset} />}
            <Badge {...TREK_ALBUM_STATUSES[album.status]} />
            <p className="text-sm break-words whitespace-pre-line text-gray-900">{album.story}</p>
            <DetailList
              rows={[
                ["From", album.name],
                ["Country or city", album.country],
                ["Trek month", album.trekMonth && formatMonth(album.trekMonth)],
                ["Received", formatDateTime(album.createdAt)],
                ["IP address", album.ipAddress],
              ]}
            />
            <ul aria-label="Photos" className="grid gap-4 sm:grid-cols-2">
              {album.photos.map((photo, index) => (
                <li key={photo.id} className="overflow-hidden rounded-lg border border-gray-200">
                  <a href={photo.url} target="_blank" rel="noopener noreferrer" className="block bg-gray-100">
                    <img src={photo.url} alt={photo.caption ?? `Photo ${index + 1}`} loading="lazy" className="h-48 w-full object-contain" />
                  </a>
                  <div className="flex items-start justify-between gap-2 p-3 text-sm">
                    <p className="min-w-0 break-words text-gray-700">
                      {index === 0 && <strong className="font-medium">Cover. </strong>}
                      {photo.caption ?? <span className="text-gray-400">No note</span>}
                    </p>
                    {canEdit && album.photos.length > 1 && (
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" aria-label={`Delete photo ${index + 1}`} onClick={() => setDeleting(photo.id)}>Delete</Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Skeleton count={5} />
        )}
      </Drawer>

      <ConfirmDialog
        isOpen={!!deleting}
        title={deleting === "album" ? "Delete album" : "Delete photo"}
        message={deleting === "album" ? `Delete the album from "${album?.name}" and all its photos? This can't be undone.` : "Delete this photo from the album? This can't be undone."}
        onConfirm={() => {
          const onSettled = () => setDeleting("");
          if (deleting === "album") deleteAlbum.mutate(id, { onSuccess: onClose, onSettled });
          else deletePhoto.mutate({ id, photoId: deleting }, { onSettled });
        }}
        onCancel={() => setDeleting("")}
        isLoading={deleteAlbum.isPending || deletePhoto.isPending}
      />
    </>
  );
}
