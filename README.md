# AISS public site (aiss.studio)

Static Next.js (App Router, `output: "export"`) + Tailwind. Build: `npm run build` → `out/`.

Figures come from `data/figures.json` until the read-only Supabase view in
`supabase/migrations/` is approved and applied (held for William).

Deploy targets: Replit (pull from GitHub, `npm run build && npm start`), Cloudflare Pages
(build command `npm run build`, output `out`). aiss.studio is NOT connected yet.
