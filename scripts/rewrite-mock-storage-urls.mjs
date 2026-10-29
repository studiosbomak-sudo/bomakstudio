import { readFileSync, writeFileSync } from "node:fs";

const map = JSON.parse(readFileSync("tmp-url-map.json", "utf8"));

function rewrite(text) {
  let next = text;
  for (const [from, to] of Object.entries(map)) {
    next = next.split(from).join(to);
  }
  return next;
}

for (const path of ["src/lib/mock/data.ts", "supabase/seed.sql"]) {
  const before = readFileSync(path, "utf8");
  const after = rewrite(before);
  writeFileSync(path, after);
  const remaining = (after.match(/bomakstudios\.com\/wp-content/g) || []).length;
  console.log(path, "remaining wordpress urls", remaining);
}
