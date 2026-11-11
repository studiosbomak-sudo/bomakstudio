import { createRequire } from "node:module";
import { PassThrough } from "node:stream";
import type { Archiver } from "archiver";
import { requireUser } from "@/lib/admin";
import {
  DELIVERABLES_BUCKET,
  isDeliveryAvailable,
} from "@/lib/deliveries";
import { createAdminClient } from "@/lib/supabase/server";

type ArchiverFactory = (
  format: string,
  options?: { zlib?: { level?: number } },
) => Archiver;

const nodeRequire = createRequire(import.meta.url);
const archiver = nodeRequire("archiver") as ArchiverFactory;

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: auth.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { id: orderId } = await context.params;

  const { data: order } = await auth.supabase
    .from("orders")
    .select("id, package:service_packages(name)")
    .eq("id", orderId)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!order) {
    return new Response(JSON.stringify({ error: "Order not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { data: delivery } = await auth.supabase
    .from("order_deliveries")
    .select("id, status, expires_at, files:order_deliverable_files(*)")
    .eq("order_id", orderId)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!delivery || !isDeliveryAvailable(delivery)) {
    return new Response(
      JSON.stringify({ error: "Gallery is no longer available" }),
      {
        status: 410,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const files = Array.isArray(delivery.files)
    ? [...delivery.files].sort((a, b) => a.sort_order - b.sort_order)
    : [];

  if (files.length === 0) {
    return new Response(JSON.stringify({ error: "No files to download" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const packageName = Array.isArray(order.package)
    ? order.package[0]?.name
    : (order.package as { name?: string } | null)?.name;
  const safeZipName = `${(packageName || "bomak-gallery")
    .replace(/[^\w.-]+/g, "-")
    .toLowerCase()}-${orderId.slice(0, 8)}.zip`;

  const admin = createAdminClient();
  const passThrough = new PassThrough();
  const archive = archiver("zip", { zlib: { level: 5 } });

  archive.on("error", (err: Error) => {
    passThrough.destroy(err);
  });

  archive.pipe(passThrough);

  void (async () => {
    try {
      const usedNames = new Set<string>();
      for (const file of files) {
        const { data, error } = await admin.storage
          .from(DELIVERABLES_BUCKET)
          .download(file.storage_path);
        if (error || !data) continue;

        let name = file.file_name || file.storage_path.split("/").pop() || "file";
        if (usedNames.has(name)) {
          const extIndex = name.lastIndexOf(".");
          const base = extIndex > 0 ? name.slice(0, extIndex) : name;
          const ext = extIndex > 0 ? name.slice(extIndex) : "";
          let i = 2;
          while (usedNames.has(`${base}-${i}${ext}`)) i += 1;
          name = `${base}-${i}${ext}`;
        }
        usedNames.add(name);
        const buffer = Buffer.from(await data.arrayBuffer());
        archive.append(buffer, { name });
      }
      await archive.finalize();
    } catch (err) {
      archive.abort();
      passThrough.destroy(
        err instanceof Error ? err : new Error("Zip failed"),
      );
    }
  })();

  const webStream = new ReadableStream<Uint8Array>({
    start(controller) {
      passThrough.on("data", (chunk: Buffer) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      passThrough.on("end", () => controller.close());
      passThrough.on("error", (err) => controller.error(err));
    },
    cancel() {
      archive.abort();
      passThrough.destroy();
    },
  });

  return new Response(webStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${safeZipName}"`,
      "Cache-Control": "no-store",
    },
  });
}
