import { DELIVERABLES_BUCKET } from "@/lib/deliveries";

const IMAGE_MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const VIDEO_MIME_BY_EXT: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  m4v: "video/x-m4v",
};

function resolveImageContentType(file: File) {
  if (file.type && file.type.startsWith("image/")) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return IMAGE_MIME_BY_EXT[ext] ?? null;
}

function resolveDeliverableContentType(file: File) {
  if (file.type?.startsWith("image/") || file.type?.startsWith("video/")) {
    return file.type;
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return IMAGE_MIME_BY_EXT[ext] ?? VIDEO_MIME_BY_EXT[ext] ?? null;
}

export function deliverableMediaType(
  mimeType: string,
): "image" | "video" {
  return mimeType.startsWith("video/") ? "video" : "image";
}

export async function uploadStudioImage(
  bucket: "portfolio" | "blog",
  file: File,
) {
  const contentType = resolveImageContentType(file);
  if (!contentType) {
    throw new Error("Please upload a JPEG, PNG, WebP, GIF, or AVIF image.");
  }

  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const safeName = file.name.replace(/[^\w.-]+/g, "-");
  const path = `${crypto.randomUUID()}-${safeName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType,
  });

  if (error) throw new Error(error.message || "Image upload failed");

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadDeliverableFile(orderId: string, file: File) {
  const contentType = resolveDeliverableContentType(file);
  if (!contentType) {
    throw new Error(
      "Please upload an image (JPEG, PNG, WebP, GIF, AVIF) or video (MP4, WebM, MOV).",
    );
  }

  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const safeName = file.name.replace(/[^\w.-]+/g, "-");
  const path = `${orderId}/${crypto.randomUUID()}-${safeName}`;

  const { error } = await supabase.storage
    .from(DELIVERABLES_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType,
    });

  if (error) throw new Error(error.message || "Upload failed");

  return {
    storagePath: path,
    fileName: file.name,
    mimeType: contentType,
    sizeBytes: file.size,
    type: deliverableMediaType(contentType),
  };
}
