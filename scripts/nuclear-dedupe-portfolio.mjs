/**
 * Hard-dedupe every portfolio series:
 * 1) exact SHA-256
 * 2) normalized 64x64 RGB fingerprint (catches re-encodes / slight metadata diffs)
 * Keeps one file per unique visual, rewrites media_assets + cover, purges orphans.
 */
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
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

async function fingerprints(buffer) {
  const sha = createHash("sha256").update(buffer).digest("hex");
  const normalized = await sharp(buffer)
    .rotate()
    .resize(64, 64, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();
  const normHash = createHash("sha256").update(normalized).digest("hex");

  // perceptual bit hash for near-dup clustering
  const gray = await sharp(buffer)
    .rotate()
    .resize(16, 16, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer();
  const avg = gray.reduce((a, b) => a + b, 0) / gray.length;
  const phash = [...gray].map((v) => (v >= avg ? "1" : "0")).join("");

  return { sha, normHash, phash, size: buffer.length };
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
const cacheDir = join("tmp-nuclear");
mkdirSync(cacheDir, { recursive: true });

const PHASH_THRESHOLD = 12; // 16x16 = 256 bits

const { data: projects, error: pErr } = await supabase
  .from("portfolio_projects")
  .select("id, slug, cover_url, category");
if (pErr) throw pErr;

const { data: allMedia, error: mErr } = await supabase
  .from("media_assets")
  .select("id, project_id, url, sort_order")
  .order("sort_order");
if (mErr) throw mErr;

async function loadBuffer(url) {
  if (!url?.startsWith(prefix)) throw new Error(`bad url ${url}`);
  const storagePath = url.slice(prefix.length);
  const local = join(cacheDir, storagePath.replaceAll("/", "__"));
  if (existsSync(local)) return { storagePath, buffer: readFileSync(local) };
  const { data, error } = await supabase.storage.from("portfolio").download(storagePath);
  if (error) throw new Error(`${storagePath}: ${error.message}`);
  const buffer = Buffer.from(await data.arrayBuffer());
  writeFileSync(local, buffer);
  return { storagePath, buffer };
}

const summary = [];
const keepStoragePaths = new Set();

for (const project of projects) {
  const media = allMedia.filter((row) => row.project_id === project.id);
  const candidates = [];

  // cover first so we prefer keeping the cover representation
  const urls = [project.cover_url, ...media.map((m) => m.url)].filter(Boolean);
  const seenUrl = new Set();
  for (const url of urls) {
    if (seenUrl.has(url)) continue;
    seenUrl.add(url);
    try {
      const { storagePath, buffer } = await loadBuffer(url);
      const fp = await fingerprints(buffer);
      candidates.push({ url, storagePath, ...fp, fromCover: url === project.cover_url });
    } catch (error) {
      console.warn(project.slug, error.message);
    }
  }

  const kept = [];
  const dropped = [];

  for (const item of candidates) {
    const twin = kept.find(
      (k) =>
        k.sha === item.sha ||
        k.normHash === item.normHash ||
        hamming(k.phash, item.phash) <= PHASH_THRESHOLD,
    );
    if (twin) {
      dropped.push({ file: basename(item.storagePath), like: basename(twin.storagePath) });
      continue;
    }
    kept.push(item);
    keepStoragePaths.add(item.storagePath);
  }

  const cover = kept[0];
  if (!cover) {
    console.warn("no images left for", project.slug);
    continue;
  }

  // replace media rows
  const { error: delErr } = await supabase
    .from("media_assets")
    .delete()
    .eq("project_id", project.id);
  if (delErr) throw delErr;

  const { error: coverErr } = await supabase
    .from("portfolio_projects")
    .update({ cover_url: cover.url })
    .eq("id", project.id);
  if (coverErr) throw coverErr;

  const rows = kept.slice(1).map((item, index) => ({
    project_id: project.id,
    type: "image",
    url: item.url,
    alt: project.category,
    sort_order: index + 1,
  }));
  if (rows.length) {
    const { error: insErr } = await supabase.from("media_assets").insert(rows);
    if (insErr) throw insErr;
  }

  summary.push({
    slug: project.slug,
    before: candidates.length,
    after: kept.length,
    dropped: dropped.length,
    samples: dropped.slice(0, 8),
  });
  console.log(
    `${project.slug}: ${candidates.length} -> ${kept.length} (dropped ${dropped.length})`,
  );
}

// purge storage files not in keep set (per folder)
const folders = [...new Set([...keepStoragePaths].map((p) => p.split("/")[0]))];
let purged = 0;
for (const folder of folders) {
  const { data: listed, error } = await supabase.storage.from("portfolio").list(folder, {
    limit: 1000,
  });
  if (error) {
    console.warn("list", folder, error.message);
    continue;
  }
  const remove = (listed ?? [])
    .map((f) => `${folder}/${f.name}`)
    .filter((path) => /\.(jpe?g|png|webp)$/i.test(path) && !keepStoragePaths.has(path));

  for (let i = 0; i < remove.length; i += 40) {
    const chunk = remove.slice(i, i + 40);
    const { error: remErr } = await supabase.storage.from("portfolio").remove(chunk);
    if (remErr) console.warn("remove", remErr.message);
    else purged += chunk.length;
  }
}

writeFileSync(
  "tmp-nuclear-report.json",
  JSON.stringify({ summary, purged, kept: keepStoragePaths.size }, null, 2),
);
console.log(JSON.stringify({ summary, purged, keptFiles: keepStoragePaths.size }, null, 2));
