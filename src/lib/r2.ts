/**
 * R2 image upload and retrieval client.
 *
 * Talks to the Cloudflare Worker defined in /worker.
 *
 * Set these env vars in your .env file:
 *   EXPO_PUBLIC_R2_WORKER_URL=https://your-worker.your-subdomain.workers.dev
 *   EXPO_PUBLIC_R2_API_TOKEN=your-secret-token
 */

const WORKER_URL = process.env.EXPO_PUBLIC_R2_WORKER_URL ?? "";
const API_TOKEN = process.env.EXPO_PUBLIC_R2_API_TOKEN ?? "";

function headers(): HeadersInit {
  return { Authorization: `Bearer ${API_TOKEN}` };
}

export type UploadResult = {
  key: string;
  url: string;
};

export type ImageListItem = {
  key: string;
  size: number;
  uploaded: string;
  url: string;
};

/**
 * Upload an image from a local file URI (e.g., from expo-image-picker).
 */
export async function uploadImage(uri: string): Promise<UploadResult> {
  const filename = uri.split("/").pop() ?? "image.jpg";
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const mimeType =
    ext === "png" ? "image/png" : ext === "gif" ? "image/gif" : "image/jpeg";

  const formData = new FormData();
  formData.append("file", {
    uri,
    name: filename,
    type: mimeType,
  } as any);

  const response = await fetch(`${WORKER_URL}/upload`, {
    method: "POST",
    headers: headers(),
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Upload failed (${response.status}): ${text}`);
  }

  return response.json();
}

/**
 * Get the full URL for an image by key.
 */
export function getImageUrl(key: string): string {
  return `${WORKER_URL}/images/${key}`;
}

/**
 * Delete an image by key.
 */
export async function deleteImage(key: string): Promise<void> {
  const response = await fetch(`${WORKER_URL}/images/${key}`, {
    method: "DELETE",
    headers: headers(),
  });

  if (!response.ok) {
    throw new Error(`Delete failed (${response.status})`);
  }
}

/**
 * List all uploaded images.
 */
export async function listImages(): Promise<ImageListItem[]> {
  const response = await fetch(`${WORKER_URL}/images`, {
    headers: headers(),
  });

  if (!response.ok) {
    throw new Error(`List failed (${response.status})`);
  }

  const data = await response.json();
  return data.images;
}
