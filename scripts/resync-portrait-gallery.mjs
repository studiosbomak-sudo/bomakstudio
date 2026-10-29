import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { basename, extname, join } from "node:path";

function loadEnv(path = ".env.local") {
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return env;
}

function extractPortraitUrls() {
  const urls = [];
  const itemRe =
    /class="vp-portfolio__item-wrap[^"]*"[^>]*data-vp-filter="portrait"[\s\S]*?href="(https:\/\/bomakstudios\.com\/wp-content\/uploads\/[^"]+\.(?:jpg|jpeg|JPG|JPEG))"/gi;

  for (const file of readdirSync(".").filter((name) => /^tmp-g-\d+\.html$/.test(name))) {
    const html = readFileSync(file, "utf8");
    let match;
    const re = new RegExp(itemRe.source, "gi");
    while ((match = re.exec(html))) {
      const url = match[1];
      if (/-(\d+)x(\d+)\./.test(url)) continue;
      if (!urls.includes(url)) urls.push(url);
    }
  }
  return urls;
}

async function download(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "BomakStudiosMigrator/1.0" },
  });
  if (!response.ok) throw new Error(`download ${response.status} ${url}`);
  const contentType = response.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return { buffer, contentType };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const env = loadEnv();
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const sourceUrls = extractPortraitUrls();
console.log("live portrait urls", sourceUrls.length);

const { data: project, error: projectError } = await supabase
  .from("portfolio_projects")
  .select("id, slug, cover_url")
  .eq("slug", "portrait")
  .single();
if (projectError) throw projectError;

const cacheDir = join("tmp-portrait-cache");
if (!existsSync(cacheDir)) mkdirSync(cacheDir, { recursive: true });

const uniqueByHash = new Map();
const uploaded = [];

for (const [index, sourceUrl] of sourceUrls.entries()) {
  const fileName = decodeURIComponent(basename(new URL(sourceUrl).pathname)).replace(
    /[^\w.-]+/g,
    "-",
  );
  const cachePath = join(cacheDir, fileName);
  let buffer;
  let contentType = "image/jpeg";

  if (existsSync(cachePath)) {
    buffer = readFileSync(cachePath);
  } else {
    const downloaded = await download(sourceUrl);
    buffer = downloaded.buffer;
    contentType = downloaded.contentType;
    writeFileSync(cachePath, buffer);
    await sleep(100);
  }

  const hash = createHash("sha256").update(buffer).digest("hex");
  if (uniqueByHash.has(hash)) {
    console.log("skip duplicate content", fileName, "->", uniqueByHash.get(hash).fileName);
    continue;
  }

  const path = `portrait/${fileName}`;
  const { error: uploadError } = await supabase.storage.from("portfolio").upload(path, buffer, {
    contentType,
    upsert: true,
    cacheControl: "31536000",
  });
  if (uploadError) throw uploadError;

  const publicUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`;
  const entry = { sourceUrl, fileName, publicUrl, hash };
  uniqueByHash.set(hash, entry);
  uploaded.push(entry);
  if ((index + 1) % 10 === 0 || index + 1 === sourceUrls.length) {
    console.log(`processed ${index + 1}/${sourceUrls.length}, unique ${uploaded.length}`);
  }
}

if (!uploaded.length) {
  console.error("no unique portraits found");
  process.exit(1);
}

const cover = uploaded[0].publicUrl;

const { error: clearError } = await supabase
  .from("media_assets")
  .delete()
  .eq("project_id", project.id);
if (clearError) throw clearError;

const { error: coverError } = await supabase
  .from("portfolio_projects")
  .update({ cover_url: cover })
  .eq("id", project.id);
if (coverError) throw coverError;

const mediaRows = uploaded.slice(1).map((item, index) => ({
  project_id: project.id,
  type: "image",
  url: item.publicUrl,
  alt: "portrait",
  sort_order: index + 1,
}));

if (mediaRows.length) {
  const { error: insertError } = await supabase.from("media_assets").insert(mediaRows);
  if (insertError) throw insertError;
}

writeFileSync(
  "tmp-portrait-unique.json",
  JSON.stringify(
    {
      liveCount: sourceUrls.length,
      uniqueCount: uploaded.length,
      cover,
      files: uploaded.map((item) => item.fileName),
    },
    null,
    2,
  ),
);

console.log(
  JSON.stringify(
    {
      liveCount: sourceUrls.length,
      uniqueCount: uploaded.length,
      mediaRows: mediaRows.length,
      coverFile: uploaded[0].fileName,
    },
    null,
    2,
  ),
);
