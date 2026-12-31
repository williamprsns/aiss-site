"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";

/**
 * One street at night, one lit window for each kind of business. Scrolling walks you along it.
 * x and y are where each window is in public/hero/street.webp, in percent. A new street means new places, nothing else.
 * `built` is only for industries in data/built.json.
 */
const STOPS: { who: string; line: string; x: number; y: number; built?: true; card: [string, string, string] }[] = [
  { who: "Farming", line: "The paperwork's done before your boots are off.", x: 8, y: 63, card: ["Movement record", "42 ewes, north field", "Filed"] },
  { who: "Insurance", line: "The claim form fills itself in.", x: 34.5, y: 54, card: ["Claim 1042", "Photos, date, policy number", "Filled in"] },
  { who: "Tourism", line: "A guide in every visitor's pocket.", x: 47.3, y: 52, built: true, card: ["Stop 4, the walled garden", "Playing in French", "Listening"] },
  { who: "Retail", line: "They design it, pay, and pick the day it arrives.", x: 56, y: 56, built: true, card: ["Oak table, 1.8 m", "Arrives Tuesday 12th", "Paid"] },
  { who: "Property", line: "Every viewing followed up before you've locked the door.", x: 61, y: 46, card: ["Viewing, 14 Mill Lane", "How did you find it?", "Sent 4:02pm"] },
  { who: "HR", line: "Everyone's holiday, and no spreadsheet.", x: 64.6, y: 56, card: ["Priya, 3 to 7 August", "Cover's already sorted", "Approved"] },
  { who: "Healthcare", line: "One cancels at nine. The gap's filled by ten past.", x: 73.4, y: 45, card: ["9:00, cancelled", "Offered to the waiting list", "Filled 9:10"] },
  { who: "Finance", line: "A site as careful as the firm behind it.", x: 74.6, y: 55, built: true, card: ["New enquiry", "Straight to the right partner", "Answered"] },
  { who: "PR and marketing", line: "A site led by film, in two languages.", x: 83.8, y: 46, built: true, card: ["The film, first", "English, then Chinese", "Live"] },
  { who: "Events", line: "Quoted before they've put the phone down.", x: 93.5, y: 68, built: true, card: ["Tent for 120", "Drawn, priced, sent", "Quote sent"] },
];
const LAST = STOPS.length - 1;
const RATIO = 1083 / 1920;

export default function Street({ title = "What would yours do?" }: { title?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const el = root.current!, box = stage.current!, pic = view.current!, words = list.current!;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, then = 0, at = -1;
    const draw = (now: number) => {
      const r = el.getBoundingClientRect(), W = box.clientWidth, H = box.clientHeight;
      const goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - H))) * LAST;
      if (at < 0 || calm) at = goal;
      at += (goal - at) * (1 - Math.exp(-(then ? now - then : 16) / 130));
      then = now;
      if (Math.abs(goal - at) < 0.002) at = goal;

      // The walk: ease between one window and the next, stepping back a little on the way.
      const i = Math.min(LAST - 1, Math.floor(at)), k = at - i, e = k * k * (3 - 2 * k);
      const a = STOPS[i], b = STOPS[i + 1];
      const x = (a.x + (b.x - a.x) * e) / 100, y = (a.y + (b.y - a.y) * e) / 100;
      const narrow = W < 800;
      // The picture keeps one size and is only ever moved, so the browser never has to draw it again.
      const near = calm ? 1 : narrow ? 2.5 : 1.6, w = Math.max(W, H / RATIO) * near, z = calm ? 1 : 1 - 0.05 * Math.sin(Math.PI * k);
      const size = `${Math.round(w)}px`;
      if (pic.style.width !== size) {
        pic.style.width = size;
        pic.style.height = `${Math.round(w * RATIO)}px`;
      }
      const ww = w * z, h = ww * RATIO;
      const left = Math.min(narrow || calm ? 0 : W * 0.34, Math.max(W - ww, W * (narrow ? 0.5 : 0.66) - x * ww)), top = Math.min(0, Math.max(H - h, H * (narrow ? 0.4 : 0.56) - y * h));
      pic.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${z})`;

      const row = words.firstElementChild as HTMLElement;
      words.style.transform = `translate3d(0, ${-(at + 0.5) * row.offsetHeight}px, 0)`;
      setOn(Math.round(at));
      raf = at === goal ? 0 : requestAnimationFrame(draw);
      if (!raf) then = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  const go = (i: number) => {
    const el = root.current!, box = stage.current!;
    const top = el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - box.clientHeight) * i) / LAST;
    scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="street" ref={root} style={{ ["--stops" as string]: LAST }}>
      <div className="street-stage" ref={stage}>
        <div className="street-view" ref={view} aria-hidden="true">
          <img src={`${PREVIEW ? "" : "/"}hero/street-4k.webp`} srcSet={`${PREVIEW ? "" : "/"}hero/street-2k.webp 2400w, ${PREVIEW ? "" : "/"}hero/street-4k.webp 4400w`} sizes="(max-width: 799px) 1100px, 160vw" alt="" loading="lazy" decoding="async" />
        </div>
        <p className="street-card" key={`card${on}`} aria-hidden="true">
          <b>{STOPS[on].card[0]}</b>
          <span>{STOPS[on].card[1]}</span>
          <em>{STOPS[on].card[2]}</em>
          <small>Example</small>
        </p>
        <div className="wrap street-front">
          <h2 className="section-title">{title}</h2>
          <div className="street-wheel">
            <i className="dia" />
            <ul ref={list}>
              {STOPS.map((s, i) => (
                <li key={s.who} data-far={Math.min(3, Math.abs(i - on))}>
                  <button type="button" onClick={() => go(i)} aria-current={i === on || undefined}>
                    {s.who}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="street-line" key={on} aria-live="polite">
            {STOPS[on].line}
            {STOPS[on].built && <small>Already built</small>}
          </p>
        </div>
      </div>
    </div>
  );
}
