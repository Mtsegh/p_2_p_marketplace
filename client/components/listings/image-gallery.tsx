"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { friendlyError } from "@/lib/error-message";
import { deleteListingImage } from "@/lib/listings-api";

interface ImageItemProps {
  image: {
    id: string;
    url: string;
    key: string;
  };
  index: number;
  onDeleteRequest: () => void;
  isDeleting: boolean;
}

/** A single image thumbnail with an always-visible, confirmed delete control. */
function ImageItem({
  image,
  index,
  onDeleteRequest,
  isDeleting,
}: ImageItemProps) {
  return (
    <div className="relative group">
      {/* Image host comes from runtime S3/CDN config (and a fake host in tests),
          so next/image cannot be given a config-time remotePattern here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={`Listing image ${index + 1}`}
        loading="lazy"
        className="w-24 h-24 rounded-lg object-cover border border-line"
      />
      <Button
        variant="danger"
        size="sm"
        onClick={onDeleteRequest}
        loading={isDeleting}
        className="absolute top-1 right-1 -mx-1 -my-1 min-h-11 min-w-11 px-2 shadow"
        aria-label={`Delete image ${index + 1}`}
      >
        &times;
      </Button>
    </div>
  );
}

interface ImageGalleryProps {
  images: Array<{
    id: string;
    url: string;
    key: string;
    position: number;
  }>;
  listingId: string;
  onImageDeleted: () => void;
}

/** Displays a grid of listing images, each with a confirmed delete action. */
export function ImageGallery({
  images,
  listingId,
  onImageDeleted,
}: ImageGalleryProps) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(imageId: string) {
    setDeleting(imageId);
    setError(null);

    try {
      await deleteListingImage({ listingId, imageId });
      onImageDeleted();
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setDeleting(null);
    }
  }

  if (images.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <Alert tone="danger" title="Could not delete the image">
          {error}
        </Alert>
      ) : null}

      <div className="grid grid-cols-3 gap-2">
        {images.map((image, index) => (
          <ImageItem
            key={image.id}
            image={image}
            index={index}
            onDeleteRequest={() => setConfirmingId(image.id)}
            isDeleting={deleting === image.id}
          />
        ))}
      </div>

      <ConfirmDialog
        open={confirmingId !== null}
        title="Delete this image?"
        confirmLabel="Delete image"
        variant="danger"
        loading={deleting !== null}
        onCancel={() => setConfirmingId(null)}
        onConfirm={() => {
          const id = confirmingId;
          setConfirmingId(null);
          if (id) void handleDelete(id);
        }}
      >
        The photo will be removed permanently. This cannot be undone.
      </ConfirmDialog>
    </div>
  );
}
