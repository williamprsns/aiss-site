"use client";

import { useEffect, useRef, useState } from "react";
import Agents, { CARDS, Portrait } from "@/components/Agents";
import CountUp from "@/components/CountUp";
import { useAgentCount } from "@/lib/agents";
import { useSeen } from "@/lib/useTween";

// Only companies with both halves on the public record. The links are our proof: check them before adding a name.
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

export default function Crew() {
  const n = useAgentCount();
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const [who, setWho] = useState<number | null>(null);
  const [card, setCard] = useState(0);
  const held = useRef(0);

  // Somebody new steps forward every few seconds, unless a visitor has just called someone.
  useEffect(() => {
    if (!seen) return;
    let step = 0;
    const next = () => {
      if (performance.now() < held.current) return;
      // Somebody from the front half, away from the edges, so they're easy to spot.
      let i = step * 137 + 11;
      const from = Math.floor(n * 0.5);
      while (Math.abs(((from + (i % (n - 1 - from))) % 25) - 12) > 8) i += 1;
      setWho(from + (i % (n - 1 - from)));
      setCard(step % CARDS.length);
      step += 1;
    };
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const first = window.setTimeout(next, still ? 0 : 900);
    const t = still ? 0 : window.setInterval(next, 4800);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [seen, n]);

  const meet = (i: number) => {
    held.current = performance.now() + 9000;
    setWho(i);
    setCard((c) => (c + 1 + (i % (CARDS.length - 1))) % CARDS.length);
  };
  const me = CARDS[card];

  return (
    <>
      <h2 className="section-title">Ahead of the curve, and staying there</h2>
      <p className="section-lede">
        We build with frontier AI. Every night one of our agents reads what the AI labs have released, every week another goes
        looking for better tools, and the good ones join the team.
      </p>
      <div ref={ref} className={`crew${seen ? " seen" : ""}`}>
        <div className="crew-head">
          <p>
            <CountUp value={n} className="crew-n" />
            <span>AI agents, each trained for one job. Press one to see its card.</span>
          </p>
          <div className={`id-card${who === null ? " blank" : ""}`}>
            <span className="id-photo">
              <Portrait />
            </span>
            <div key={card} className="id-words">
              <strong>{me.name}</strong>
              <p>{me.job}</p>
              <p className="id-from">
                <span>Trained on</span> {me.from}
              </p>
            </div>
          </div>
        </div>
        <div className="crew-world">
          <Agents n={n} cols={50} className="crew-wide" who={who} onMeet={meet} />
          <Agents n={n} cols={25} className="crew-tall" who={who} onMeet={meet} />
        </div>
      </div>
      <h3 className="names-title">Using the same tools as</h3>
      {/* Names in our own lettering, not their logos: a wall of logos reads as a client list, and they aren't clients. */}
      <div className="names">
        <div>
          {Array.from({ length: 8 }, (_, i) =>
            SAME.map((c) => (
              <span key={c.name + i} aria-hidden={i > 0}>{c.name}</span>
            )),
          )}
        </div>
      </div>
      <p className="names-sub">Claude Code for the software, PostgreSQL on AWS for the data.</p>
    </>
  );
}
