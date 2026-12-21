"use client";

import { useEffect, useRef, useState } from "react";
import { HOURS_PER_WEEK, HOURS_PER_YEAR, totals, useStory } from "@/lib/story";

const fmt = (n: number, dp = 0) =>
  new Intl.NumberFormat("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(n);

/** One decimal place under ten, whole numbers above. */
const nice = (n: number) => (n < 10 ? fmt(n, n % 1 < 0.05 || n % 1 > 0.95 ? 0 : 1) : fmt(n));

export default function InThatTime() {
  const s = useStory();
  const { hours } = totals(s);
  const track = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);

  const cards = [
    {
      art: <Deckchair />,
      big: nice(hours / HOURS_PER_WEEK / s.team),
      line: s.team === 1 ? "extra weeks of holiday, every year" : "extra weeks of holiday, for everyone on the team",
    },
    { art: <Phone />, big: fmt(hours * 2), line: "calls with new clients, half an hour each" },
    { art: <Desk />, big: nice(hours / HOURS_PER_YEAR), line: "full-time people, paid all year to do nothing else" },
    { art: <Whale />, big: nice(hours / 24), line: "readings of Moby-Dick aloud, cover to cover (about a day each)" },
  ];

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setAt(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const last = at >= cards.length - 1;

  return (
    <section id="could" className="story story-could" aria-labelledby="could-title" aria-roledescription="carousel">
      <div className="wrap story-narrow center">
        <h2 id="could-title" className="story-title">
          In that time,
          <br />
          your team could have had&hellip;
        </h2>
      </div>
      <ol ref={track} className="could-track">
        {cards.map((c, i) => (
          <li key={i} className="could-card" aria-roledescription="slide" aria-label={`${i + 1} of ${cards.length}`}>
            <div className="could-art">{c.art}</div>
            <p className="could-big">{c.big}</p>
            <p className="could-line">{c.line}</p>
          </li>
        ))}
      </ol>
      <div className="wrap story-narrow center">
        <div className="could-dots" role="tablist" aria-label="Choose a card">
          {cards.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === at}
              aria-label={`Card ${i + 1}`}
              className={i === at ? "on" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
        {last ? (
          <a href="#turn" className="pill-button">
            I get it
          </a>
        ) : (
          <button type="button" className="pill-button" onClick={() => go(at + 1)}>
            Continue
          </button>
        )}
      </div>
    </section>
  );
}

/* Original line drawings, in the site's greys. */
const ink = "#13233A";
const steel = "#C3CEDA";
const mist = "#EEF1F4";

function Deckchair() {
  // A beach umbrella over a towel.
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true">
      <circle cx="180" cy="34" r="16" fill={mist} stroke={steel} strokeWidth="3" />
      <path d="M10 160 Q110 144 210 160" fill="none" stroke={steel} strokeWidth="3" strokeLinecap="round" />
      <path d="M98 50 L118 154" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M38 78 C52 30 120 18 152 56 Z" fill="#fff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M95 30 C88 44 86 58 89 66 M120 30 C122 44 122 54 119 62" fill="none" stroke={steel} strokeWidth="3" />
      <g transform="rotate(-4 76 147)">
        <rect x="44" y="140" width="64" height="14" rx="3" fill={mist} stroke={ink} strokeWidth="3" />
        <path d="M58 142 V152 M72 142 V152 M86 142 V152" stroke={steel} strokeWidth="3" />
      </g>
    </svg>
  );
}

function Phone() {
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true">
      <rect x="44" y="96" width="132" height="62" rx="14" fill={mist} stroke={ink} strokeWidth="4" />
      <path d="M36 70 Q110 30 184 70 L176 92 Q150 82 142 84 L140 98 L80 98 L78 84 Q70 82 44 92 Z" fill="#fff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={88 + c * 22} cy={112 + r * 14} r="4" fill={steel} />),
      )}
      <path d="M150 30 q10 8 0 16 M162 22 q18 16 0 32" fill="none" stroke={steel} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Desk() {
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true">
      <line x1="10" y1="164" x2="210" y2="164" stroke={steel} strokeWidth="3" strokeLinecap="round" />
      <rect x="28" y="92" width="120" height="8" rx="3" fill={ink} />
      <path d="M36 100 V164 M140 100 V164" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <rect x="60" y="52" width="56" height="36" rx="4" fill={mist} stroke={ink} strokeWidth="4" />
      <path d="M88 88 V92" stroke={ink} strokeWidth="4" />
      <rect x="156" y="70" width="34" height="44" rx="8" fill="#fff" stroke={ink} strokeWidth="4" />
      <path d="M150 118 H196 M173 118 V148 M156 160 L173 148 L190 160" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Whale() {
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true">
      <path d="M8 150 q14 -8 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke={steel} strokeWidth="3" strokeLinecap="round" />
      <path d="M30 120 Q40 70 108 70 Q168 70 176 112 L198 92 Q200 112 190 124 Q204 134 204 148 L178 132 Q170 150 120 150 Q40 150 30 120 Z" fill={mist} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="66" cy="104" r="4" fill={ink} />
      <path d="M44 128 Q80 138 120 132" fill="none" stroke={steel} strokeWidth="3" strokeLinecap="round" />
      <path d="M96 66 q-6 -18 -18 -24 M96 66 q2 -20 12 -28 M96 66 q8 -14 22 -16" fill="none" stroke={steel} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
