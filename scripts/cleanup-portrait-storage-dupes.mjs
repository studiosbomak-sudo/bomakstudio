import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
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

const { data: project, error: projectError } = await supabase
  .from("portfolio_projects")
  .select("id, cover_url")
  .eq("slug", "portrait")
  .single();
if (projectError) throw projectError;

const { data: media, error: mediaError } = await supabase
  .from("media_assets")
  .select("id, url, sort_order")
  .eq("project_id", project.id)
  .order("sort_order");
if (mediaError) throw mediaError;

const referenced = new Set(
  [project.cover_url, ...media.map((row) => row.url)]
    .filter(Boolean)
    .map((url) => url.split("/portfolio/")[1]),
);

const { data: listed, error: listError } = await supabase.storage.from("portfolio").list("portrait", {
  limit: 1000,
});
if (listError) throw listError;

const cacheDir = join("tmp-portrait-phash");
mkdirSync(cacheDir, { recursive: true });

const byHash = new Map();
const files = [];

for (const file of listed) {
  if (!/\.jpe?g$/i.test(file.name)) continue;
  const storagePath = `portrait/${file.name}`;
  const local = join(cacheDir, file.name);
  let buf;
  if (existsSync(local)) {
    buf = readFileSync(local);
  } else {
    const { data, error } = await supabase.storage.from("portfolio").download(storagePath);
    if (error) {
      console.warn("download fail", file.name, error.message);
      continue;
    }
    buf = Buffer.from(await data.arrayBuffer());
    writeFileSync(local, buf);
  }
  const hash = createHash("sha256").update(buf).digest("hex");
  const entry = { name: file.name, storagePath, hash, size: buf.length, referenced: referenced.has(storagePath) };
  files.push(entry);
  if (!byHash.has(hash)) byHash.set(hash, []);
  byHash.get(hash).push(entry);
}

const removePaths = [];
const duplicateGroups = [];

for (const [, group] of byHash) {
  if (group.length < 2) {
    // orphan unique file not referenced? keep referenced only; remove unreferenced uniques too if not in DB
    for (const item of group) {
      if (!item.referenced) removePaths.push(item.storagePath);
    }
    continue;
  }

  duplicateGroups.push(group.map((item) => item.name));
  const keep =
    group.find((item) => item.referenced) ??
    group.find((item) => item.name === "Portrait-21.jpg") ??
    group[0];

  for (const item of group) {
    if (item.storagePath === keep.storagePath) continue;
    removePaths.push(item.storagePath);
  }
}

// Also content-dedupe DB media rows (same bytes, different urls)
const urlToHash = new Map(files.map((item) => [`${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/${item.storagePath}`, item.hash]));
const seenHash = new Set();
const removeMediaIds = [];
let coverHash = urlToHash.get(project.cover_url);
if (coverHash) seenHash.add(coverHash);

for (const row of media) {
  const hash = urlToHash.get(row.url);
  if (!hash) continue;
  if (seenHash.has(hash)) {
    removeMediaIds.push(row.id);
    continue;
  }
  seenHash.add(hash);
}

if (removeMediaIds.length) {
  const { error } = await supabase.from("media_assets").delete().in("id", removeMediaIds);
  if (error) throw error;
}

const uniqueRemove = [...new Set(removePaths)];
for (let i = 0; i < uniqueRemove.length; i += 50) {
  const chunk = uniqueRemove.slice(i, i + 50);
  const { error } = await supabase.storage.from("portfolio").remove(chunk);
  if (error) console.warn("remove chunk failed", error.message);
}

const { count } = await supabase
  .from("media_assets")
  .select("*", { count: "exact", head: true })
  .eq("project_id", project.id);

const { data: remaining } = await supabase.storage.from("portfolio").list("portrait", { limit: 1000 });

console.log(
  JSON.stringify(
    {
      storageBefore: files.length,
      storageAfter: remaining?.length ?? null,
      duplicateGroups: duplicateGroups.length,
      removedStorage: uniqueRemove.length,
      removedMediaRows: removeMediaIds.length,
      mediaRemaining: count,
      sampleRemoved: uniqueRemove.slice(0, 15),
    },
    null,
    2,
  ),
);
