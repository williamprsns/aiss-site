"use client";

import CountUp from "@/components/CountUp";
import { useAgentCount } from "@/lib/agents";
import { useSeen } from "@/lib/useTween";

const TILE = 20;

// Only companies with both halves on the public record. Each link is the page that says so.
const SAME = [
  {
    name: "Goldman Sachs",
    code: "https://finance.yahoo.com/technology/ai/articles/goldman-sachs-restricts-ai-coding-150508601.html",
    data: "https://developer.gs.com/blog/posts/building-multi-region-resiliency-with-amazon-rds-and-amazon-aurora",
  },
  {
    name: "Netflix",
    code: "https://www.anthropic.com/news/anthropic-acquires-bun-as-claude-code-reaches-usd1b-milestone",
    data: "https://aws.amazon.com/blogs/database/netflix-consolidates-relational-database-infrastructure-on-amazon-aurora-achieving-up-to-75-improved-performance",
  },
  {
    name: "Zendesk",
    code: "https://claude.com/product/claude-code/enterprise",
    data: "https://aws.amazon.com/blogs/database/how-zendesk-achieved-cost-and-performance-gains-by-moving-to-amazon-aurora-postgresql/",
  },
  {
    name: "Wiz",
    code: "https://claude.com/product/claude-code/enterprise",
    data: "https://aws.amazon.com/blogs/database/how-wiz-achieved-near-zero-downtime-for-amazon-aurora-postgresql-major-version-upgrades-at-scale-using-aurora-blue-green-deployments/",
  },
];

function Yes({ href }: { href?: string }) {
  const gem = (
    <svg viewBox="0 0 16 20" aria-hidden="true">
      <path d="M8 1l7 9-7 9-7-9z" />
    </svg>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {gem}
      <span className="sr-only">Yes, see the source</span>
    </a>
  ) : (
    <span className="gem">
      {gem}
      <span className="sr-only">Yes</span>
    </span>
  );
}

/** One diamond per agent, in rows. The last one is having a break. */
function Field({ n, cols, className }: { n: number; cols: number; className: string }) {
  const at = (i: number) => [(i % cols) * TILE + TILE / 2, Math.floor(i / cols) * TILE + TILE / 2];
  let d = "";
  for (let i = 0; i < n - 1; i++) {
    const [x, y] = at(i);
    d += `M${x} ${y - 7}l5.5 7-5.5 7-5.5-7z`;
  }
  const [x, y] = at(n - 1);
  return (
    <svg className={className} viewBox={`0 0 ${cols * TILE} ${Math.ceil(n / cols) * TILE + 34}`} aria-hidden="true">
      <path d={d} className="crew-all" />
      <path d={`M${x} ${y - 7}l5.5 7-5.5 7-5.5-7z`} className="crew-tea" />
      <text x={x - 2} y={y + 30} textAnchor="end" className="crew-note">
        this one&rsquo;s making the tea
      </text>
    </svg>
  );
}

export default function Crew() {
  const n = useAgentCount();
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  return (
    <>
      <h2 className="section-title">
        A small team of <CountUp value={n} className="crew-n" />
      </h2>
      <p className="section-lede">
        Each one is an AI agent with a single job. One reads contracts, one chases invoices, and one exists purely to argue
        with our plans. The ones we wrote ourselves learn from the jobs we finish.
      </p>
      <div ref={ref} className={`crew${seen ? " seen" : ""}`}>
        <Field n={n} cols={50} className="crew-wide" />
        <Field n={n} cols={25} className="crew-tall" />
      </div>
      <h3 className="stack-title">Built like the big ones</h3>
      <p className="section-lede">
        We write software with Claude Code and keep the data in PostgreSQL on Amazon Web Services. So do engineers at these
        companies. Then we add the {n} above.
      </p>
      <table className="stack">
        <thead>
          <tr>
            <td />
            <th scope="col">Builds with Claude Code</th>
            <th scope="col">PostgreSQL on AWS</th>
          </tr>
        </thead>
        <tbody>
          <tr className="us">
            <th scope="row">AISS</th>
            <td><Yes /></td>
            <td><Yes /></td>
          </tr>
          {SAME.map((c) => (
            <tr key={c.name}>
              <th scope="row">{c.name}</th>
              <td><Yes href={c.code} /></td>
              <td><Yes href={c.data} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fineprint">Press a diamond to see where each one was made public. We use the same tools; we don&rsquo;t work with them. Yet.</p>
    </>
  );
}
