import { useRef, type ChangeEvent } from "react";
import { Camera } from "lucide-react";
import { AVATAR_TYPES, useAvatarUpload } from "@/hooks/useAvatarUpload";
import { getErrorMessage } from "@/lib/apiError";
import { Button } from "./Button";

interface AvatarUploadProps {
  onUploaded: (path: string) => void;
  disabled?: boolean;
}

export function AvatarUpload({ onUploaded, disabled = false }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useAvatarUpload();

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) upload.mutate(file, { onSuccess: onUploaded });
  };

  return (
    <div className="text-center">
      <input
        ref={inputRef}
        type="file"
        accept={AVATAR_TYPES.join(",")}
        className="hidden"
        aria-label="Profile photo"
        onChange={onChange}
        disabled={disabled}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={<Camera className="h-4 w-4" />}
        onClick={() => inputRef.current?.click()}
        isLoading={upload.isPending}
        disabled={disabled}
      >
        Change photo
      </Button>
      <p className={`mt-1.5 text-xs ${upload.isError ? "text-red-600" : "text-gray-500"}`}>
        {upload.isError ? getErrorMessage(upload.error) : "JPG, PNG or WebP. Max 5MB."}
      </p>
    </div>
  );
}
