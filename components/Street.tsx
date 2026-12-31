"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";

/**
 * One glass building at night, cut open: a room for each kind of business, most valuable to us first, and one green line running through all of them.
 * Every room is its own picture in public/hero/rooms (name.webp, and name-2x.webp for sharp screens), each the same size, so they join edge to edge in any order.
 * x is the thing to look at in that room, in percent of its width. `built` is only for industries in data/built.json.
 */
const STOPS: { who: string; line: string; room: string; x: number; built?: true; card: [string, string, string] }[] = [
  { who: "Finance", line: "A site as careful as the firm behind it.", room: "finance", x: 50, built: true, card: ["New enquiry", "Straight to the right partner", "Answered"] },
  { who: "Insurance", line: "The claim form fills itself in.", room: "insurance", x: 60, card: ["Claim 1042", "Photos, date, policy number", "Filled in"] },
  { who: "Property", line: "Every viewing followed up before you've locked the door.", room: "property", x: 50, card: ["Viewing, 14 Mill Lane", "How did you find it?", "Sent 4:02pm"] },
  { who: "Healthcare", line: "One cancels at nine. The gap's filled by ten past.", room: "healthcare", x: 34, card: ["9:00, cancelled", "Offered to the waiting list", "Filled 9:10"] },
  { who: "Events", line: "Quoted before they've put the phone down.", room: "events", x: 50, built: true, card: ["Tent for 120", "Drawn, priced, sent", "Quote sent"] },
  { who: "PR and marketing", line: "A site led by film, in two languages.", room: "pr", x: 47, built: true, card: ["The film, first", "English, then Chinese", "Live"] },
  { who: "HR", line: "Everyone's holiday, and no spreadsheet.", room: "hr", x: 73, card: ["Priya, 3 to 7 August", "Cover's already sorted", "Approved"] },
  { who: "Retail", line: "They design it, pay, and pick the day it arrives.", room: "retail", x: 72, built: true, card: ["Oak table, 1.8 m", "Arrives Tuesday 12th", "Paid"] },
  { who: "Tourism", line: "A guide in every visitor's pocket.", room: "tourism", x: 50, built: true, card: ["Stop 4, the walled garden", "Playing in French", "Listening"] },
  { who: "Farming", line: "The paperwork's done before your boots are off.", room: "farming", x: 44, card: ["Movement record", "42 ewes, north field", "Filed"] },
];
const room = (name: string) => `${PREVIEW ? "" : "/"}hero/rooms/${name}.webp`;
const LAST = STOPS.length - 1;
const RATIO = 1024 / 1510; // one room, height over width

export default function Street({ title = "What would yours do?" }: { title?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);
  const [near, setNear] = useState(false);

  // The rooms are only fetched once the reader is a screen or two away.
  useEffect(() => {
    const io = new IntersectionObserver(([x]) => x.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "150% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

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
      const x = i + a.x / 100 + (1 + (b.x - a.x) / 100) * e; // in rooms, from the left end of the building
      const narrow = W < 800;
      // The building keeps one size and is only ever moved, so the browser never has to draw it again.
      const tall = Math.round(narrow ? H * 0.57 : H * 1.05), z = calm ? 1 : 1 - 0.045 * Math.sin(Math.PI * k);
      if (pic.style.height !== `${tall}px`) {
        pic.style.height = `${tall}px`;
        pic.style.width = `${(tall / RATIO) * STOPS.length}px`;
      }
      const left = W * (narrow ? 0.5 : 0.66) - x * (tall / RATIO) * z, top = narrow ? H * 0.125 : (H - tall * z) * 0.6;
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
          {near &&
            STOPS.map((s) => <img key={s.room} src={room(s.room)} srcSet={`${room(s.room)} 1100w, ${room(`${s.room}-2x`)} 2200w`} sizes="(max-width: 799px) 750px, 1400px" alt="" decoding="async" />)}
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
