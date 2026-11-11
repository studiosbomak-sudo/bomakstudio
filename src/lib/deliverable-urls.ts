import {
  DELIVERABLES_BUCKET,
  SIGNED_URL_TTL_SECONDS,
} from "@/lib/deliveries";
import { createAdminClient } from "@/lib/supabase/server";
import type { OrderDeliverableFile } from "@/lib/types";

export async function signDeliverableUrls(
  files: OrderDeliverableFile[],
  expiresIn = SIGNED_URL_TTL_SECONDS,
) {
  if (files.length === 0) return [] as Array<OrderDeliverableFile & { url: string }>;

  const admin = createAdminClient();
  const signed = await Promise.all(
    files.map(async (file) => {
      const { data, error } = await admin.storage
        .from(DELIVERABLES_BUCKET)
        .createSignedUrl(file.storage_path, expiresIn);

      if (error || !data?.signedUrl) {
        return { ...file, url: "" };
      }
      return { ...file, url: data.signedUrl };
    }),
  );

  return signed.filter((file) => file.url);
}
