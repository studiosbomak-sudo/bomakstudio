import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function download(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "BomakStudiosMigrator/1.0" },
  });
  if (!response.ok) {
    throw new Error(`download ${response.status} ${url}`);
  }
  const contentType = response.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return { buffer, contentType };
}

function storagePath(slug, sourceUrl) {
  const raw = decodeURIComponent(basename(new URL(sourceUrl).pathname));
  const safe = raw.replace(/[^\w.-]+/g, "-");
  return `${slug}/${safe}`;
}

function publicUrl(supabaseUrl, path) {
  return `${supabaseUrl}/storage/v1/object/public/portfolio/${path}`;
}

const env = loadEnv();
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: projects, error: projectsError } = await supabase
  .from("portfolio_projects")
  .select("id, slug, cover_url")
  .order("slug");

if (projectsError) throw projectsError;

const { data: mediaRows, error: mediaError } = await supabase
  .from("media_assets")
  .select("id, project_id, url, sort_order");

if (mediaError) throw mediaError;

const projectById = Object.fromEntries(projects.map((p) => [p.id, p]));
const jobs = [];

for (const project of projects) {
  if (project.cover_url?.includes("bomakstudios.com")) {
    jobs.push({
      kind: "cover",
      projectId: project.id,
      slug: project.slug,
      sourceUrl: project.cover_url,
    });
  }
}

for (const row of mediaRows) {
  const project = projectById[row.project_id];
  if (!project) continue;
  if (row.url?.includes("bomakstudios.com")) {
    jobs.push({
      kind: "media",
      mediaId: row.id,
      projectId: project.id,
      slug: project.slug,
      sourceUrl: row.url,
    });
  }
}

const cacheDir = join("tmp-migrate-cache");
if (!existsSync(cacheDir)) mkdirSync(cacheDir, { recursive: true });

const urlMap = new Map();
let uploaded = 0;
let skipped = 0;
let failed = 0;

console.log(`jobs ${jobs.length}`);

for (const [index, job] of jobs.entries()) {
  try {
    if (urlMap.has(job.sourceUrl)) {
      const mapped = urlMap.get(job.sourceUrl);
      if (job.kind === "cover") {
        await supabase
          .from("portfolio_projects")
          .update({ cover_url: mapped })
          .eq("id", job.projectId);
      } else {
        await supabase
          .from("media_assets")
          .update({ url: mapped })
          .eq("id", job.mediaId);
      }
      skipped += 1;
      continue;
    }

    const path = storagePath(job.slug, job.sourceUrl);
    const cacheName = Buffer.from(job.sourceUrl).toString("base64url").slice(0, 80);
    const cachePath = join(cacheDir, cacheName + (extname(path) || ".jpg"));

    let buffer;
    let contentType;
    if (existsSync(cachePath)) {
      buffer = readFileSync(cachePath);
      contentType =
        path.endsWith(".png") ? "image/png" : path.endsWith(".webp") ? "image/webp" : "image/jpeg";
    } else {
      const downloaded = await download(job.sourceUrl);
      buffer = downloaded.buffer;
      contentType = downloaded.contentType;
      writeFileSync(cachePath, buffer);
      await sleep(120);
    }

    const { error: uploadError } = await supabase.storage
      .from("portfolio")
      .upload(path, buffer, {
        contentType,
        upsert: true,
        cacheControl: "31536000",
      });

    if (uploadError) throw uploadError;

    const mapped = publicUrl(supabaseUrl, path);
    urlMap.set(job.sourceUrl, mapped);

    if (job.kind === "cover") {
      const { error } = await supabase
        .from("portfolio_projects")
        .update({ cover_url: mapped })
        .eq("id", job.projectId);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("media_assets")
        .update({ url: mapped })
        .eq("id", job.mediaId);
      if (error) throw error;
    }

    uploaded += 1;
    if ((index + 1) % 10 === 0 || index + 1 === jobs.length) {
      console.log(`progress ${index + 1}/${jobs.length} uploaded=${uploaded} reused=${skipped} failed=${failed}`);
    }
  } catch (error) {
    failed += 1;
    console.error(`fail ${job.slug} ${job.sourceUrl}:`, error.message || error);
  }
}

writeFileSync(
  "tmp-url-map.json",
  JSON.stringify(Object.fromEntries(urlMap), null, 2),
);

console.log(
  JSON.stringify({ uploaded, skipped, failed, unique: urlMap.size }, null, 2),
);
