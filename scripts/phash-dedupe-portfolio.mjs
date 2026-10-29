import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

function loadEnv(path = ".env.local") {
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return env;
}

async function phash(buffer) {
  const raw = await sharp(buffer)
    .rotate()
    .resize(32, 32, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer();
  const avg = raw.reduce((a, b) => a + b, 0) / raw.length;
  return [...raw].map((v) => (v >= avg ? "1" : "0")).join("");
}

function hamming(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

const env = loadEnv();
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const prefix = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/`;
const cacheDir = join("tmp-phash-all");
mkdirSync(cacheDir, { recursive: true });

const { data: projects } = await supabase.from("portfolio_projects").select("id, slug, cover_url");
const { data: media } = await supabase
  .from("media_assets")
  .select("id, project_id, url, sort_order")
  .order("sort_order");

async function load(url) {
  const path = url.slice(prefix.length);
  const local = join(cacheDir, path.replaceAll("/", "__"));
  if (existsSync(local)) return { path, buf: readFileSync(local) };
  const { data, error } = await supabase.storage.from("portfolio").download(path);
  if (error) throw new Error(`${path}: ${error.message}`);
  const buf = Buffer.from(await data.arrayBuffer());
  writeFileSync(local, buf);
  return { path, buf };
}

const THRESHOLD = 18; // 32x32 bits = 1024; 18 is near-identical
const removeMediaIds = [];
const report = [];

for (const project of projects) {
  const rows = [
    { id: null, url: project.cover_url, kind: "cover" },
    ...media
      .filter((m) => m.project_id === project.id)
      .map((m) => ({ id: m.id, url: m.url, kind: "media" })),
  ];

  const entries = [];
  for (const row of rows) {
    if (!row.url?.startsWith(prefix)) continue;
    try {
      const { path, buf } = await load(row.url);
      entries.push({
        ...row,
        path,
        sha: createHash("sha256").update(buf).digest("hex"),
        hash: await phash(buf),
        size: buf.length,
      });
    } catch (error) {
      console.warn(error.message);
    }
  }

  const keep = [];
  const removed = [];
  for (const entry of entries) {
    const twin = keep.find(
      (k) =>
        k.sha === entry.sha ||
        hamming(k.hash, entry.hash) <= THRESHOLD,
    );
    if (twin) {
      removed.push({ file: entry.path, like: twin.path, kind: entry.kind });
      if (entry.id) removeMediaIds.push(entry.id);
      continue;
    }
    keep.push(entry);
  }

  report.push({
    slug: project.slug,
    before: entries.length,
    after: keep.length,
    removed: removed.map((r) => `${r.file} ~= ${r.like}`),
  });
  console.log(
    project.slug,
    `before ${entries.length} after ${keep.length} removed ${removed.length}`,
  );
}

if (removeMediaIds.length) {
  for (let i = 0; i < removeMediaIds.length; i += 80) {
    const chunk = removeMediaIds.slice(i, i + 80);
    const { error } = await supabase.from("media_assets").delete().in("id", chunk);
    if (error) throw error;
  }
}

writeFileSync("tmp-phash-report.json", JSON.stringify({ removeMediaIds, report }, null, 2));
console.log(JSON.stringify({ removedMedia: removeMediaIds.length, report }, null, 2));
