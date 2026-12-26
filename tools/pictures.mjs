// Client screenshots live on their own branch, "pictures", so any of them can be taken away for good if a client asks.
// Runs before every build: fetches whatever public/work is missing, and stops the build if one can't be had.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const FROM = "https://raw.githubusercontent.com/williamprsns/aiss-site/pictures/";
const NAMES = [
  ..."home work more dancer".split(" ").map((n) => `agency-${n}`),
  ..."home designer quote".split(" ").map((n) => `events-${n}`),
  ...[1, 2, 3, 6, 7, 8].map((n) => `phone-${n}`),
  ..."planner planner-kit planner-pick planner-tent".split(" "),
  ..."emails vault finances pipeline".split(" ").map((n) => `real-${n}`),
  ..."silver gold red".split(" ").map((n) => `trees-${n}`),
];

mkdirSync("public/work", { recursive: true });
for (const name of NAMES) {
  const file = `public/work/${name}.webp`;
  if (existsSync(file)) continue;
  const res = await fetch(`${FROM}${name}.webp`);
  if (!res.ok) throw new Error(`Couldn't fetch ${name}.webp from the pictures branch (${res.status})`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log(`Fetched ${name}.webp`);
}
