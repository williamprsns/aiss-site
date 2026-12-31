// Run after `npm run build`: node preview/build.mjs. Writes preview/dist/, which is not committed.
import { build } from "esbuild";
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

// The preview is served from a folder, so root paths become relative.
// In the order the real pages load them: the names change with every build, and the later file wins.
const order = [...new Set(["out/index.html", "out/contact/index.html"].flatMap((p) => readFileSync(p, "utf8").match(/[\w-]+\.css/g) ?? []))];
const css = readdirSync("out/_next/static/css")
  .sort((a, b) => order.indexOf(a) - order.indexOf(b))
  .map((f) => readFileSync(`out/_next/static/css/${f}`, "utf8"))
  .join("\n")
  .replace(/url\(\/_next\/static\/media\/([^)]+)\)/g, (_, f) =>
    f.endsWith(".woff2") ? `url(data:font/woff2;base64,${readFileSync(`out/_next/static/media/${f}`).toString("base64")})` : "url(data:,)",
  )
  .replace(/url\("?\/hero\//g, (m) => m.replace("/hero/", "hero/"));
const js = await build({
  entryPoints: ["preview/main.tsx"],
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NEXT_PUBLIC_PREVIEW": '"1"', "process.env.NEXT_PUBLIC_ENQUIRY_URL": "undefined", "process.env.NEXT_PUBLIC_CALL_URL": "undefined", "process.env.NODE_ENV": '"production"' },
});
mkdirSync("preview/dist/work", { recursive: true });
cpSync("public/work", "preview/dist/work", { recursive: true });
cpSync("public/own", "preview/dist/own", { recursive: true });
cpSync("public/hero", "preview/dist/hero", { recursive: true });
cpSync("public/film", "preview/dist/film", { recursive: true });
writeFileSync(
  "preview/dist/index.html",
  `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AISS site preview</title><meta name="claude:search" content="A private preview of the redesigned AISS website: dark navy pages with green figures, an opening film of a rainy window and a desk working by itself, project tiles, and an enquiry letter that folds into an envelope. Has Home, Work, and Contact views. Nothing typed in the form is sent."><style>${css}</style></head><body><div id="root"></div><script>${js.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`,
);
