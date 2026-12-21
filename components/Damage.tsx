"use client";

import { totals, useStory } from "@/lib/story";
import { useSeen, useTween } from "@/lib/useTween";

const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

export default function Damage() {
  const s = useStory();
  const { hours, cost } = totals(s);
  const [ref, seen] = useSeen<HTMLDivElement>(0.4);
  const shownHours = useTween(seen ? hours : 0, 1400, 0);
  const shownCost = useTween(seen ? cost : 0, 1400, 0);

  return (
    <section id="damage" className="story story-damage" aria-labelledby="damage-title">
      <div ref={ref} className="wrap story-narrow center">
        <h2 id="damage-title" className="story-title">
          Here&rsquo;s the damage
        </h2>
        <ClockArt />
        <p className="damage-num" aria-live="polite">
          {whole.format(Math.round(shownHours))}
        </p>
        <p className="damage-unit">hours a year, across the team, gone to repeat work</p>
        <p className={`damage-badge${seen ? " in" : ""}`}>or £{whole.format(Math.round(shownCost))}</p>
        <p className="damage-coda">a year. Every year.</p>
      </div>
    </section>
  );
}

function ClockArt() {
  return (
    <svg className="damage-art" viewBox="0 0 160 150" aria-hidden="true">
      <defs>
        <radialGradient id="clk" cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#DCE2E9" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="140" rx="46" ry="5" fill="#EEF1F4" />
      <circle cx="44" cy="30" r="20" fill="url(#clk)" stroke="#C3CEDA" strokeWidth="2" />
      <circle cx="116" cy="30" r="20" fill="url(#clk)" stroke="#C3CEDA" strokeWidth="2" />
      <path d="M56 118 L44 136 M104 118 L116 136" stroke="#C3CEDA" strokeWidth="6" strokeLinecap="round" />
      <circle cx="80" cy="78" r="50" fill="url(#clk)" stroke="#C3CEDA" strokeWidth="5" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={80 + Math.sin(a) * 38}
            y1={78 - Math.cos(a) * 38}
            x2={80 + Math.sin(a) * 43}
            y2={78 - Math.cos(a) * 43}
            stroke="#C3CEDA"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        );
      })}
      <g className="clock-hand">
        <line x1="80" y1="78" x2="80" y2="44" stroke="#13233A" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <line x1="80" y1="78" x2="80" y2="106" stroke="#13233A" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="80" cy="78" r="4" fill="#13233A" />
    </svg>
  );
}
