# AISS public site (aiss.studio)

Static Next.js (App Router, `output: "export"`) + Tailwind. Build: `npm run build` → `out/`.

Figures come from `data/figures.json` until the read-only Supabase view in
`supabase/migrations/` is approved and applied (held for William).

Deploy targets: Replit (pull from GitHub, `npm run build && npm start`), Cloudflare Pages
(build command `npm run build`, output `out`). aiss.studio is NOT connected yet.

## Changing the design

Preview: `npm run build && rm -rf preview/dist && node preview/build.mjs`, then `python3 tools/check.py` (page errors,
missing files, sideways scroll, full-page pictures). `tools/shots.py` turns browser captures into sharp screenshots and
cut-outs. `tools/hero.py` makes the hero photo; the photo itself was generated in Canva.
