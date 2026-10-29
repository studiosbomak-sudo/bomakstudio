const IMAGE_MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

function resolveImageContentType(file: File) {
  if (file.type && file.type.startsWith("image/")) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return IMAGE_MIME_BY_EXT[ext] ?? null;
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
