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

const ONLY = {
  b_w: "black-and-white",
  pre_wedding: "pre-wedding",
};

function extract(filterName) {
  const urls = [];
  const itemRe = new RegExp(
    `class="vp-portfolio__item-wrap[^"]*"[^>]*data-vp-filter="${filterName}"[\\s\\S]*?href="(https:\\/\\/bomakstudios\\.com\\/wp-content\\/uploads\\/[^"]+\\.(?:jpg|jpeg|JPG|JPEG))"`,
    "gi",
  );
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

const summary = [];

for (const [filter, slug] of Object.entries(ONLY)) {
  const sourceUrls = extract(filter);
  console.log(filter, "->", slug, "urls", sourceUrls.length);

  const { data: project, error: projectError } = await supabase
    .from("portfolio_projects")
    .select("id, slug, category")
    .eq("slug", slug)
    .single();
  if (projectError) throw projectError;

  const cacheDir = join("tmp-gallery-cache", slug);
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
      const downloaded = await download(sourceUrl);
      buffer = downloaded.buffer;
      contentType = downloaded.contentType;
      writeFileSync(cachePath, buffer);
      await sleep(80);
    }

    const hash = createHash("sha256").update(buffer).digest("hex");
    if (uniqueByHash.has(hash)) continue;

    const path = `${slug}/${fileName}`;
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
    console.log(`${slug}: ${index + 1}/${sourceUrls.length} unique ${uploaded.length}`);
  }

  await supabase.from("media_assets").delete().eq("project_id", project.id);
  await supabase
    .from("portfolio_projects")
    .update({ cover_url: uploaded[0].publicUrl })
    .eq("id", project.id);

  const mediaRows = uploaded.slice(1).map((item, index) => ({
    project_id: project.id,
    type: "image",
    url: item.publicUrl,
    alt: project.category,
    sort_order: index + 1,
  }));
  if (mediaRows.length) {
    const { error } = await supabase.from("media_assets").insert(mediaRows);
    if (error) throw error;
  }

  summary.push({
    slug,
    live: sourceUrls.length,
    unique: uploaded.length,
    mediaRows: mediaRows.length,
  });
}

console.log(JSON.stringify(summary, null, 2));
