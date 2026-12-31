"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";

const src = (img: string) => `${PREVIEW ? "" : "/"}work/${img}.webp`;

/**
 * One idea for each kind of business. "Built" ones are real and in data/built.json, shown with the real work.
 * The rest are ideas and say so. Add `film` once a clip exists in public/film/trades (name only, no ending).
 */
type Trade = { who: string; idea: string; img?: string; fit?: "phone"; film?: string };
const BUILT: Trade[] = [
  { who: "Events", idea: "Draw the tent, and the quote writes itself. Down to the last peg.", img: "planner" },
  { who: "Retail", idea: "The customer designs it, pays for it, and picks the day it arrives.", img: "trees-red" },
  { who: "Heritage and tourism", idea: "Visitors get a guide in their pocket. The team sees where everyone went.", img: "phone-6", fit: "phone" },
  { who: "PR and marketing", idea: "A site led by film, in English and in Chinese.", img: "agency-home" },
];
const COULD: Trade[] = [
  { who: "Car repair", idea: "Walk round the car with a phone. The estimate is ready before the kettle." },
  { who: "Insurance", idea: "The form fills itself in. The customer only has to check it." },
  { who: "Logistics", idea: "The driver's lost. He gets an answer, and nobody at the office picks up a phone." },
  { who: "Finance", idea: "The board pack is written before anyone asks where it is." },
  { who: "Dentists", idea: "Somebody cancels at nine. The gap is filled by ten past." },
  { who: "Farming", idea: "The paperwork's done before your boots are off." },
  { who: "Property", idea: "Every viewing is followed up before you've locked the door." },
];
const ALL = [...BUILT, ...COULD];

export default function Industries() {
  const [at, setAt] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const t = ALL[at];
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches), []);

  const list = (name: string, trades: Trade[], from: number) => (
    <div>
      <h3>{name}</h3>
      <ul>
        {trades.map((x, i) => (
          <li key={x.who}>
            <button type="button" aria-pressed={at === from + i} onClick={() => setAt(from + i)}>
              {x.who}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <div className="ind">
        <div className="ind-list">
          {list("Already built for", BUILT, 0)}
          {list("Could be yours", COULD, BUILT.length)}
        </div>
        <div className={`ind-stage${t.img ? " real" : ""}`} ref={stage} aria-live="polite">
          <div className="ind-scene" key={t.who}>
            {t.film && !calm && <video src={`${PREVIEW ? "" : "/"}film/trades/${t.film}.mp4`} autoPlay muted loop playsInline />}
            {t.img && <img src={src(t.img)} alt="" className={t.fit} />}
          </div>
          <p key={`p${t.who}`}>{t.idea}</p>
        </div>
      </div>
      <p className="no-limit">
        No presets, so no ceiling: what we can build is <em>unlimited</em>. If you can describe it, we can build it.
      </p>
    </>
  );
}
