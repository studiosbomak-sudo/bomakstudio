import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

function loadEnv(path = ".env.local") {
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return env;
}

const env = loadEnv();
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const cacheDir = join("tmp-portfolio-dedupe");
mkdirSync(cacheDir, { recursive: true });

const { data: projects, error: projectsError } = await supabase
  .from("portfolio_projects")
  .select("id, slug, cover_url, category")
  .order("slug");
if (projectsError) throw projectsError;

const { data: media, error: mediaError } = await supabase
  .from("media_assets")
  .select("id, project_id, url, sort_order")
  .order("sort_order", { ascending: true });
if (mediaError) throw mediaError;

const publicPrefix = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/`;

function storagePathFromUrl(url) {
  if (!url?.startsWith(publicPrefix)) return null;
  return url.slice(publicPrefix.length);
}

async function downloadByPath(storagePath) {
  const local = join(cacheDir, storagePath.replaceAll("/", "__"));
  if (existsSync(local)) return readFileSync(local);
  const { data, error } = await supabase.storage.from("portfolio").download(storagePath);
  if (error) throw new Error(`download ${storagePath}: ${error.message}`);
  const buf = Buffer.from(await data.arrayBuffer());
  writeFileSync(local, buf);
  return buf;
}

async function hashUrl(url) {
  const storagePath = storagePathFromUrl(url);
  if (!storagePath) return null;
  const buf = await downloadByPath(storagePath);
  return {
    storagePath,
    hash: createHash("sha256").update(buf).digest("hex"),
    size: buf.length,
  };
}

const report = {
  projects: projects.length,
  mediaBefore: media.length,
  duplicateGroups: [],
  removedMediaIds: [],
  coverUpdates: [],
  removedStorage: [],
  keptByHash: {},
};

// Build hash index for every referenced URL
const urlMeta = new Map();
const allUrls = [
  ...projects.map((p) => p.cover_url),
  ...media.map((m) => m.url),
].filter(Boolean);

const uniqueUrls = [...new Set(allUrls)];
for (const [index, url] of uniqueUrls.entries()) {
  try {
    const meta = await hashUrl(url);
    if (meta) urlMeta.set(url, meta);
  } catch (error) {
    console.warn("skip url", url, error.message);
  }
  if ((index + 1) % 20 === 0 || index + 1 === uniqueUrls.length) {
    console.log(`hashed ${index + 1}/${uniqueUrls.length}`);
  }
}

// Per-project: keep first occurrence of each content hash (cover first, then media by sort)
const mediaIdsToDelete = new Set();
const storageKeep = new Set();
const storageCandidates = new Map(); // hash -> preferred storagePath

for (const project of projects) {
  const seen = new Set();
  const projectMedia = media
    .filter((row) => row.project_id === project.id)
    .sort((a, b) => a.sort_order - b.sort_order);

  const coverMeta = urlMeta.get(project.cover_url);
  if (coverMeta) {
    seen.add(coverMeta.hash);
    storageKeep.add(coverMeta.storagePath);
    storageCandidates.set(coverMeta.hash, coverMeta.storagePath);
  }

  let duplicateCount = 0;
  for (const row of projectMedia) {
    const meta = urlMeta.get(row.url);
    if (!meta) continue;

    if (seen.has(meta.hash)) {
      mediaIdsToDelete.add(row.id);
      duplicateCount += 1;
      continue;
    }

    seen.add(meta.hash);
    storageKeep.add(meta.storagePath);
    if (!storageCandidates.has(meta.hash)) {
      storageCandidates.set(meta.hash, meta.storagePath);
    }
  }

  // If cover itself duplicates something we prefer not to change cover unless
  // cover URL points to same bytes as another kept media (already handled).
  // If cover URL is broken / missing meta, leave as-is.

  if (duplicateCount > 0) {
    report.duplicateGroups.push({
      slug: project.slug,
      removedMedia: duplicateCount,
      uniqueKept: seen.size,
    });
  }
}

if (mediaIdsToDelete.size) {
  const ids = [...mediaIdsToDelete];
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const { error } = await supabase.from("media_assets").delete().in("id", chunk);
    if (error) throw error;
  }
  report.removedMediaIds = ids;
}

// List all storage folders used by projects and purge unreferenced / byte-duplicate orphans
const folders = [...new Set([...storageKeep].map((path) => path.split("/")[0]))];
for (const folder of folders) {
  const { data: listed, error } = await supabase.storage.from("portfolio").list(folder, {
    limit: 1000,
  });
  if (error) {
    console.warn("list failed", folder, error.message);
    continue;
  }

  const byHash = new Map();
  for (const file of listed ?? []) {
    if (!/\.(jpe?g|png|webp)$/i.test(file.name)) continue;
    const storagePath = `${folder}/${file.name}`;
    let buf;
    try {
      buf = await downloadByPath(storagePath);
    } catch (error) {
      console.warn("skip file", storagePath, error.message);
      continue;
    }
    const hash = createHash("sha256").update(buf).digest("hex");
    if (!byHash.has(hash)) byHash.set(hash, []);
    byHash.get(hash).push(storagePath);
  }

  const toRemove = [];
  for (const [hash, paths] of byHash) {
    const preferred = storageCandidates.get(hash);
    const keepPath =
      (preferred && paths.includes(preferred) && preferred) ||
      paths.find((path) => storageKeep.has(path)) ||
      paths[0];

    for (const path of paths) {
      if (path === keepPath) continue;
      toRemove.push(path);
    }

    // Also remove files that are unique-content but not referenced by DB at all
    if (!storageKeep.has(keepPath) && !preferred) {
      toRemove.push(keepPath);
    }
  }

  const uniqueRemove = [...new Set(toRemove)];
  for (let i = 0; i < uniqueRemove.length; i += 40) {
    const chunk = uniqueRemove.slice(i, i + 40);
    const { error: removeError } = await supabase.storage.from("portfolio").remove(chunk);
    if (removeError) console.warn("storage remove failed", removeError.message, chunk[0]);
    else report.removedStorage.push(...chunk);
  }
}

const { count } = await supabase
  .from("media_assets")
  .select("*", { count: "exact", head: true });

report.mediaAfter = count;
writeFileSync("tmp-dedupe-report.json", JSON.stringify(report, null, 2));
console.log(
  JSON.stringify(
    {
      mediaBefore: report.mediaBefore,
      mediaAfter: report.mediaAfter,
      removedMedia: report.removedMediaIds.length,
      removedStorage: report.removedStorage.length,
      byProject: report.duplicateGroups,
    },
    null,
    2,
  ),
);
