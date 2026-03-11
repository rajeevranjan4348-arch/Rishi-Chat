import { useState, useCallback } from "react";

export interface UploadedMedia {
  id: string;
  fileName: string;
  fileType: "image" | "pdf" | "text";
  fileSize: number;
  url?: string;
  dataUrl?: string;
}

export function useMediaUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File, conversationId: number): Promise<UploadedMedia | null> => {
      setUploading(true);
      setError(null);

      try {
        // Determine file type
        let fileType: "image" | "pdf" | "text" = "text";
        if (file.type.startsWith("image/")) {
          fileType = "image";
        } else if (file.type === "application/pdf") {
          fileType = "pdf";
        }

        // Create FormData
        const formData = new FormData();
        formData.append("file", file);
        formData.append("fileType", fileType);
        formData.append("conversationId", String(conversationId));

        const response = await fetch(
          `/api/conversations/${conversationId}/media`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const data = await response.json();

        // For images, create data URL for preview
        if (fileType === "image") {
          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string);
            reader.readAsDataURL(file);
          });
          return { ...data, dataUrl };
        }

        return data;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        setError(message);
        return null;
      } finally {
        setUploading(false);
      }
    },
    []
  );

  return { uploadFile, uploading, error };
}
