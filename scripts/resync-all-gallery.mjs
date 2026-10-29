import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { basename, join } from "node:path";

function loadEnv(path = ".env.local") {
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return env;
}

const FILTER_TO_SLUG = {
  portrait: "portrait",
  wedding: "wedding",
  "pre-wedding": "pre-wedding",
  pre_wedding: "pre-wedding",
  prewedding: "pre-wedding",
  product: "product",
  "black-white": "black-and-white",
  "black-and-white": "black-and-white",
  b_w: "black-and-white",
  graduation: "graduation",
  family: "family",
  art: "art",
};

function extractByFilter() {
  const byFilter = new Map();
  const itemRe =
    /class="vp-portfolio__item-wrap[^"]*"[^>]*data-vp-filter="([^"]+)"[\s\S]*?href="(https:\/\/bomakstudios\.com\/wp-content\/uploads\/[^"]+\.(?:jpg|jpeg|JPG|JPEG))"/gi;

  for (const file of readdirSync(".").filter((name) => /^tmp-g-\d+\.html$/.test(name))) {
    const html = readFileSync(file, "utf8");
    let match;
    const re = new RegExp(itemRe.source, "gi");
    while ((match = re.exec(html))) {
      const filter = match[1].trim().toLowerCase();
      const url = match[2];
      if (/-(\d+)x(\d+)\./.test(url)) continue;
      if (!byFilter.has(filter)) byFilter.set(filter, []);
      const list = byFilter.get(filter);
      if (!list.includes(url)) list.push(url);
    }
  }
  return byFilter;
}

async function download(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "BomakStudiosMigrator/1.0" },
  });
  if (!response.ok) throw new Error(`download ${response.status} ${url}`);
  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    contentType: response.headers.get("content-type") || "image/jpeg",
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const env = loadEnv();
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const byFilter = extractByFilter();
console.log(
  "filters",
  [...byFilter.entries()].map(([filter, urls]) => `${filter}:${urls.length}`).join(", "),
);

const { data: projects, error: projectsError } = await supabase
  .from("portfolio_projects")
  .select("id, slug, category");
if (projectsError) throw projectsError;

const projectBySlug = new Map(projects.map((project) => [project.slug, project]));
const cacheRoot = join("tmp-gallery-cache");
mkdirSync(cacheRoot, { recursive: true });

const summary = [];

for (const [filter, sourceUrls] of byFilter) {
  const slug = FILTER_TO_SLUG[filter];
  if (!slug) {
    console.warn("unmapped filter", filter);
    continue;
  }
  const project = projectBySlug.get(slug);
  if (!project) {
    console.warn("no project for slug", slug);
    continue;
  }

  const folder = slug;
  const cacheDir = join(cacheRoot, folder);
  mkdirSync(cacheDir, { recursive: true });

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
      try {
        const downloaded = await download(sourceUrl);
        buffer = downloaded.buffer;
        contentType = downloaded.contentType;
        writeFileSync(cachePath, buffer);
        await sleep(80);
      } catch (error) {
        console.warn("download fail", sourceUrl, error.message);
        continue;
      }
    }

    const hash = createHash("sha256").update(buffer).digest("hex");
    if (uniqueByHash.has(hash)) continue;

    const path = `${folder}/${fileName}`;
    const { error: uploadError } = await supabase.storage.from("portfolio").upload(path, buffer, {
      contentType,
      upsert: true,
      cacheControl: "31536000",
    });
    if (uploadError) throw uploadError;

    const publicUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`;
    const entry = { fileName, publicUrl, hash };
    uniqueByHash.set(hash, entry);
    uploaded.push(entry);

    if ((index + 1) % 15 === 0 || index + 1 === sourceUrls.length) {
      console.log(`${slug}: processed ${index + 1}/${sourceUrls.length}, unique ${uploaded.length}`);
    }
  }

  if (!uploaded.length) {
    console.warn("no uploads for", slug);
    continue;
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
    alt: project.category,
    sort_order: index + 1,
  }));

  if (mediaRows.length) {
    const { error: insertError } = await supabase.from("media_assets").insert(mediaRows);
    if (insertError) throw insertError;
  }

  summary.push({
    slug,
    live: sourceUrls.length,
    unique: uploaded.length,
    mediaRows: mediaRows.length,
    cover: uploaded[0].fileName,
  });
}

writeFileSync("tmp-resync-all-report.json", JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
