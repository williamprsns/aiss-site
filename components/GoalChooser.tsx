"use client";

import type { ReactNode } from "react";
import { GOALS, type Goal, setStory, totals, useStory } from "@/lib/story";
import { useTween } from "@/lib/useTween";

const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

const ART: Record<Goal, ReactNode> = {
  win: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M10 70 H110" stroke="currentColor" strokeOpacity=".35" strokeWidth="2" />
      {[18, 30, 26, 44, 58].map((h, i) => (
        <rect key={i} x={16 + i * 19} y={70 - h} width="12" height={h} rx="2" fill="currentColor" fillOpacity={i === 4 ? 1 : 0.45} />
      ))}
    </svg>
  ),
  customers: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M14 14 h52 a8 8 0 0 1 8 8 v18 a8 8 0 0 1 -8 8 h-30 l-12 10 v-10 h-10 a8 8 0 0 1 -8 -8 v-18 a8 8 0 0 1 8 -8z" fill="currentColor" fillOpacity=".45" />
      <path d="M58 32 h48 a8 8 0 0 1 8 8 v16 a8 8 0 0 1 -8 8 h-6 v10 l-12 -10 h-30 a8 8 0 0 1 -8 -8 v-16 a8 8 0 0 1 8 -8z" fill="currentColor" />
    </svg>
  ),
  home: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <circle cx="88" cy="22" r="12" fill="currentColor" />
      <path d="M14 72 V44 L40 24 L66 44 V72 Z" fill="currentColor" fillOpacity=".45" />
      <rect x="34" y="52" width="12" height="20" fill="currentColor" />
      <path d="M4 72 H116" stroke="currentColor" strokeOpacity=".35" strokeWidth="2" />
    </svg>
  ),
  build: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <rect x="18" y="48" width="28" height="24" rx="3" fill="currentColor" fillOpacity=".45" />
      <rect x="50" y="48" width="28" height="24" rx="3" fill="currentColor" fillOpacity=".45" />
      <rect x="34" y="22" width="28" height="24" rx="3" fill="currentColor" fillOpacity=".7" />
      <path d="M92 18 L100 26 L92 34 L84 26 Z" fill="currentColor" />
    </svg>
  ),
};

export default function GoalChooser() {
  const s = useStory();
  const half = totals(s).hours / 2;
  const shown = useTween(half, 600);

  const toggle = (g: Goal) =>
    setStory({ goals: s.goals.includes(g) ? s.goals.filter((x) => x !== g) : [...s.goals, g] });

  return (
    <section id="spend" className="story story-spend" aria-labelledby="spend-title">
      <div className="wrap story-narrow">
        <p className="spend-lede">If we took even half of it off you, that&rsquo;s</p>
        <p className="spend-num">{whole.format(Math.round(shown))} hours back</p>
        <p className="spend-lede">in your first year.</p>
        <h2 id="spend-title" className="spend-q">
          What would you spend them on?
        </h2>
        <ul className="goals">
          {GOALS.map((g) => {
            const on = s.goals.includes(g.id);
            return (
              <li key={g.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  className={`goal goal-${g.id}${on ? " on" : ""}`}
                  onClick={() => toggle(g.id)}
                >
                  <span className="goal-tick" aria-hidden="true" />
                  <span className="goal-art">{ART[g.id]}</span>
                  <span className="goal-label">{g.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <a href="#contact" className={`pill-button${s.goals.length ? "" : " is-off"}`} aria-disabled={!s.goals.length}>
          Continue
        </a>
      </div>
    </section>
  );
}
