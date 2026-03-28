import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { uploadImage, UploadResult } from "@/lib/r2";

type UseImageUploadReturn = {
  pickAndUpload: () => Promise<UploadResult | null>;
  uploading: boolean;
  error: string | null;
};

/**
 * Hook for picking an image from the library and uploading to R2.
 *
 * Usage:
 *   const { pickAndUpload, uploading, error } = useImageUpload();
 *   const result = await pickAndUpload();
 *   if (result) console.log(result.url);
 */
export function useImageUpload(): UseImageUploadReturn {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pickAndUpload(): Promise<UploadResult | null> {
    setError(null);

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      setError("Permission to access photos was denied.");
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    setUploading(true);
    try {
      const uploaded = await uploadImage(result.assets[0].uri);
      return uploaded;
    } catch (e: any) {
      setError(e.message ?? "Upload failed");
      return null;
    } finally {
      setUploading(false);
    }
  }

  return { pickAndUpload, uploading, error };
}
