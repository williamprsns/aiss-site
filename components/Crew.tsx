"use client";

import CountUp from "@/components/CountUp";
import { useAgentCount } from "@/lib/agents";
import { useSeen } from "@/lib/useTween";

const TILE = 20;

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
      <ul className="proof">
        <li>
          <strong className="num">8 of the Fortune 10</strong>
          <p>are customers of Claude, the frontier AI ours run on.</p>
        </li>
        <li>
          <strong>Netflix, Spotify, KPMG, L&rsquo;Or&eacute;al, and Salesforce</strong>
          <p>build software with Claude Code. So do we.</p>
        </li>
        <li>
          <strong>Amazon Web Services, London</strong>
          <p>is where our databases live: Amazon&rsquo;s cloud, on UK soil.</p>
        </li>
      </ul>
      <p className="fineprint">
        Customers as named by Anthropic, in{" "}
        <a href="https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation">February 2026</a> and{" "}
        <a href="https://www.anthropic.com/news/anthropic-acquires-bun-as-claude-code-reaches-usd1b-milestone">December 2025</a>. We use the same
        tools; we don&rsquo;t work with those companies. Yet.
      </p>
    </>
  );
}
