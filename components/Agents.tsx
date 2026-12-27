"use client";

import { useMemo, useRef } from "react";

// Real agents from our own board, and what each one was really trained on. Keep it that way: check the agent's file first.
export const CARDS = [
  { name: "The Site Designer", job: "Designs this website, and only this website", from: "Every note our founder has given on it" },
  { name: "The Night Manager", job: "Runs the others while we sleep and reports by breakfast", from: "Its own post-mortems, written the morning after" },
  { name: "The Speed Coach", job: "Makes pages load faster", from: "Vercel's 70 performance rules" },
  { name: "The Contradictor", job: "Argues with a plan until nothing in it is assumed", from: "An open-source interview method" },
  { name: "The Locksmith", job: "Checks logins, permissions, and keys before anything goes live", from: "Cloudflare's security audit method" },
  { name: "The Waffle Remover", job: "Rewrites anything that sounds like a robot", from: "Wikipedia's guide to spotting AI writing" },
  { name: "The Database Keeper", job: "Keeps the data quick, tidy, and private", from: "Supabase's own PostgreSQL handbook" },
  { name: "The Contract Reader", job: "Flags the clauses that aren't on your side", from: "Anthropic's legal toolkit" },
  { name: "The Dispatcher", job: "Picks the right agents for each job", from: "A file on every other agent here" },
  { name: "The App Launcher", job: "Takes phone apps to the App Store and Google Play", from: "The Expo team's own playbook" },
  { name: "The Screen Critic", job: "Uses a page as five different people would, then marks it", from: "Nielsen's ten usability rules" },
  { name: "The Invoice Chaser", job: "Finds who's late and writes the polite nudge", from: "Anthropic's small business toolkit" },
  { name: "The Timekeeper", job: "Says how long a job will really take", from: "How long the last ones really took" },
  { name: "The Apprentice", job: "Watches what we correct and teaches the rest", from: "Every edit we've made to its work" },
  { name: "The Brand Keeper", job: "Learns how a client sounds, then holds everyone to it", from: "The client's own website, emails, and calls" },
];

/** The figure on the card. */
export function Portrait() {
  return (
    <svg viewBox="3 5 20 27" aria-hidden="true">
      <path d={body(13, 32) + head(13, 32)} />
      <path className="team-gem" d={gem(13, 32)} />
    </svg>
  );
}

const W = 20, ROW = 21, TALL = 27, PAD = 28;
// They stand on the horizon, so the rows fall away at each end. Matches the picture in tools/dawn.py.
const BEND: Record<number, number> = { 50: 52, 25: 30 };

/** One of us: a head, and the A from the logo with its diamond. Drawn around the feet at x, y. */
const body = (x: number, y: number) => `M${x - 2.3} ${y - 17}h4.6l5.4 17h-4.5l-1.1-3.6h-4.2l-1.1 3.6h-4.5z`;
const gem = (x: number, y: number) => `M${x} ${y - 12.6}l2.3 3.3-2.3 3.3-2.3-3.3z`;
const head = (x: number, y: number) => `M${x - 3.5} ${y - 21.6}a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0z`;

/** The whole team, stood in rows like a school photo. Whoever is up steps forward; press anyone else to call them. */
export default function Agents({ n, cols, className, who, onMeet }: { n: number; cols: number; className: string; who: number | null; onMeet: (i: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);

  const team = useMemo(() => {
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const rows = Math.ceil(n / cols);
    return Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const x = (i % cols) * W + W / 2 + ((cols - inRow) * W) / 2 + (row % 2 ? W / 2 : 0) + (r() - 0.5) * 3;
      const drop = (BEND[cols] ?? 0) * ((2 * x) / (cols * W + W / 2) - 1) ** 2;
      return { x, y: PAD + TALL + row * ROW + (r() - 0.5) * 4 + drop, row, far: 1 - row / Math.max(1, rows - 1) };
    });
  }, [n, cols]);
  const rows = team[n - 1].row + 1;
  const wide = cols * W + W / 2, high = PAD + TALL + (rows - 1) * ROW + 34 + (BEND[cols] ?? 0);

  // Press anyone in the photo and they step forward.
  const meet = (e: React.PointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return;
    const px = ((e.clientX - box.left) / box.width) * wide, py = ((e.clientY - box.top) / box.height) * high;
    let best = 0, d = Infinity;
    team.forEach((a, i) => {
      const dist = (a.x - px) ** 2 + (a.y - 13 - py) ** 2;
      if (dist < d && i < n - 1) [best, d] = [i, dist];
    });
    onMeet(best);
  };

  const a = who === null ? null : team[Math.min(who, n - 1)];
  const tea = team[n - 1];

  return (
    <svg ref={svg} viewBox={`0 0 ${wide} ${high}`} className={`${className} team`} onPointerDown={meet} role="img" aria-label={`${n} small figures in rows, one for each AI agent`}>
      {Array.from({ length: rows }, (_, row) => {
        const line = team.filter((t, i) => t.row === row && i < n - 1);
        return (
          <g key={row} className="team-row" style={{ "--far": (1 - row / Math.max(1, rows - 1)).toFixed(2), "--r": row } as React.CSSProperties}>
            <path className="team-body" d={line.map((t) => body(t.x, t.y) + head(t.x, t.y)).join("")} />
            <path className="team-gem" d={line.map((t) => gem(t.x, t.y)).join("")} />
          </g>
        );
      })}
      <g className="team-tea">
        <path d={body(tea.x, tea.y) + head(tea.x, tea.y)} />
        <path className="team-gem" d={gem(tea.x, tea.y)} />
        <path className="mug" d={`M${tea.x + 6} ${tea.y - 11}h5v5a1.5 1.5 0 0 1-1.5 1.5h-2a1.5 1.5 0 0 1-1.5-1.5z`} />
        <text x={Math.min(tea.x, wide - 6)} y={tea.y + 22} textAnchor="end">this one&rsquo;s making the tea</text>
      </g>
      {a && (
        <g key={who} className="team-up" style={{ transformOrigin: `${a.x}px ${a.y}px` }}>
          <path d={body(a.x, a.y) + head(a.x, a.y)} />
          <path className="team-gem" d={gem(a.x, a.y)} />
        </g>
      )}
    </svg>
  );
}
