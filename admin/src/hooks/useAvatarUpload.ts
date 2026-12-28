import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

/** Uploads the signed-in user's photo and returns its storage path. */
export const useAvatarUpload = () =>
  useMutation({
    mutationFn: async (file: File) => {
      if (!AVATAR_TYPES.includes(file.type)) throw new Error("Only JPG, PNG or WebP images allowed");
      if (file.size > MAX_BYTES) throw new Error("File size must be under 5MB");
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post<ApiResponse<{ path: string }>>("/files/avatar", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.data.path;
    },
  });
