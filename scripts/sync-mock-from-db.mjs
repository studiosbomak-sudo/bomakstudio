import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync } from "node:fs";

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
const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const { data: projects, error: pErr } = await supabase
  .from("portfolio_projects")
  .select("*")
  .order("created_at", { ascending: false });
if (pErr) throw pErr;

const { data: media, error: mErr } = await supabase
  .from("media_assets")
  .select("*")
  .order("sort_order", { ascending: true });
if (mErr) throw mErr;

const byProject = {};
for (const row of media) {
  byProject[row.project_id] ??= [];
  byProject[row.project_id].push(row.url);
}

const portfolioProjects = projects.map((p, index) => ({
  id: String(index + 1),
  title: p.title,
  slug: p.slug,
  cover_url: p.cover_url,
  category: p.category,
  excerpt: p.excerpt,
  body: p.body,
  published: p.published,
  featured: p.featured,
  created_at: p.created_at,
}));

const portfolioMediaBySlug = Object.fromEntries(
  projects.map((p) => [p.slug, byProject[p.id] ?? []]),
);

const mockPath = "src/lib/mock/data.ts";
let mock = readFileSync(mockPath, "utf8");

mock = mock.replace(
  /export const portfolioProjects: PortfolioProject\[] = \[[\s\S]*?\];/,
  `export const portfolioProjects: PortfolioProject[] = ${JSON.stringify(
    portfolioProjects,
    null,
    2,
  )};`,
);

mock = mock.replace(
  /export const portfolioMediaBySlug: Record<string, string\[]> = \{[\s\S]*?\};/,
  `export const portfolioMediaBySlug: Record<string, string[]> = ${JSON.stringify(
    portfolioMediaBySlug,
    null,
    2,
  )};`,
);

writeFileSync(mockPath, mock);
const leftover = (mock.match(/bomakstudios\.com\/wp-content/g) || []).length;
console.log("projects", portfolioProjects.length, "leftover wordpress", leftover);
