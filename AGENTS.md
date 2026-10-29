<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI stack

This app uses **shadcn/ui** (`base-lyra`) with **Phosphor** icons (`@phosphor-icons/react`). Prefer adding components via `npx shadcn@latest add …` and use Phosphor icons with `data-icon` inside Buttons. See `.cursor/rules/shadcn-ui.mdc`.
