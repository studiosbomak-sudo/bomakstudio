import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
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

async function perceptualHash(buffer) {
  const raw = await sharp(buffer)
    .rotate()
    .resize(16, 16, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer();
  let sum = 0;
  for (const value of raw) sum += value;
  const avg = sum / raw.length;
  let bits = "";
  for (const value of raw) bits += value >= avg ? "1" : "0";
  return bits;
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
  .order("sort_order", { ascending: true });
if (mediaError) throw mediaError;

const urls = [project.cover_url, ...media.map((row) => row.url)].filter(Boolean);
const uniqueUrls = [...new Set(urls)];

const cacheDir = join("tmp-portrait-phash");
mkdirSync(cacheDir, { recursive: true });

const entries = [];
for (const [index, url] of uniqueUrls.entries()) {
  const fileName = url.split("/").pop();
  const cachePath = join(cacheDir, fileName);
  let buffer;
  if (existsSync(cachePath)) {
    buffer = readFileSync(cachePath);
  } else {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`fetch ${response.status} ${url}`);
    buffer = Buffer.from(await response.arrayBuffer());
    writeFileSync(cachePath, buffer);
  }
  const hash = await perceptualHash(buffer);
  const sha = createHash("sha256").update(buffer).digest("hex");
  entries.push({ url, fileName, hash, sha, size: buffer.length });
  if ((index + 1) % 10 === 0 || index + 1 === uniqueUrls.length) {
    console.log(`hashed ${index + 1}/${uniqueUrls.length}`);
  }
}

const THRESHOLD = 8;
const clusters = [];
const assigned = new Set();

for (let i = 0; i < entries.length; i++) {
  if (assigned.has(i)) continue;
  const cluster = [entries[i]];
  assigned.add(i);
  for (let j = i + 1; j < entries.length; j++) {
    if (assigned.has(j)) continue;
    if (hamming(entries[i].hash, entries[j].hash) <= THRESHOLD) {
      cluster.push(entries[j]);
      assigned.add(j);
    }
  }
  clusters.push(cluster);
}

const duplicateClusters = clusters.filter((cluster) => cluster.length > 1);
console.log(
  JSON.stringify(
    {
      total: entries.length,
      clusters: clusters.length,
      duplicateGroups: duplicateClusters.map((cluster) =>
        cluster.map((item) => ({ file: item.fileName, size: item.size })),
      ),
    },
    null,
    2,
  ),
);

writeFileSync(
  "tmp-portrait-clusters.json",
  JSON.stringify({ clusters: duplicateClusters, all: clusters }, null, 2),
);

// Keep first URL in each cluster; delete the rest from media + storage.
const keep = new Set(clusters.map((cluster) => cluster[0].url));
const removeUrls = entries.map((item) => item.url).filter((url) => !keep.has(url));

if (!removeUrls.length) {
  console.log("no visual duplicates to remove");
  process.exit(0);
}

console.log("removing", removeUrls.length, "duplicate urls");

const removeIds = media.filter((row) => removeUrls.includes(row.url)).map((row) => row.id);
if (removeIds.length) {
  const { error } = await supabase.from("media_assets").delete().in("id", removeIds);
  if (error) throw error;
}

if (removeUrls.includes(project.cover_url)) {
  const replacement = [...keep][0];
  const { error } = await supabase
    .from("portfolio_projects")
    .update({ cover_url: replacement })
    .eq("id", project.id);
  if (error) throw error;
  console.log("cover replaced with", replacement);
}

for (const url of removeUrls) {
  const path = url.split("/storage/v1/object/public/portfolio/")[1];
  if (!path) continue;
  const { error } = await supabase.storage.from("portfolio").remove([path]);
  if (error) console.warn("storage remove failed", path, error.message);
}

const { count } = await supabase
  .from("media_assets")
  .select("*", { count: "exact", head: true })
  .eq("project_id", project.id);

console.log(
  JSON.stringify(
    {
      removed: removeUrls.length,
      kept: keep.size,
      mediaRemaining: count,
      removedFiles: removeUrls.map((url) => url.split("/").pop()),
    },
    null,
    2,
  ),
);
