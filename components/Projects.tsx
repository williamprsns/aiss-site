"use client";

import { useEffect, useRef, useState } from "react";
import CountUp from "@/components/CountUp";
import Typed from "@/components/Typed";
import { PREVIEW } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

// Clients stay anonymous: names and logos are taken out of every picture.
// Pictures live in public/work, outside this public repo until each client agrees.
const src = (img: string) => `${PREVIEW ? "" : "/"}work/${img}.webp`;

/** Something in the screenshot that lifts out of it. Places are percentages of the frame. */
type Pop = { img: string; left: number; top: number; width: number; kind?: "sheet" | "cut" };
type Shot = { say: string; img?: string; phones?: string[]; alt: string; pops?: Pop[] };
type Project = {
  id: string;
  who: string;
  bar: string;
  value: number;
  prefix?: string;
  suffix: string;
  line: string;
  shots: Shot[];
  layout: "wide" | "flip" | "half";
  stamp?: string;
};

const PROJECTS: Project[] = [
  {
    id: "tents",
    layout: "wide",
    who: "An events company, and the app it runs on",
    bar: "tent designer",
    value: 1100,
    suffix: " hours",
    line: "back a year, now that sales and operations share one app",
    stamp: "Fusion 360, retired",
    shots: [
      { say: "Drawn to the half metre", img: "planner", alt: "Four joined tents drawn to scale in the tent designer", pops: [{ img: "planner-kit", left: -4, top: 30, width: 34, kind: "sheet" }] },
      { say: "Every last peg counted", img: "planner", alt: "The same plan, with its pick list of pegs, plates and carabiners", pops: [{ img: "planner-pick", left: 63, top: 34, width: 40, kind: "sheet" }] },
      {
        say: "Then seen in 3D, guests and all",
        img: "planner",
        alt: "The plan again, with its tent standing beside it in 3D: tables, guests and festoon lights",
        pops: [{ img: "planner-tent", left: 27, top: 61, width: 78, kind: "cut" }],
      },
    ],
  },
  {
    id: "events",
    layout: "half",
    who: "The same company's website",
    bar: "website",
    value: 48,
    suffix: " hours",
    line: "to build, with a 3D tent designer for a quote form",
    shots: [
      { say: "The front door", img: "events-home", alt: "A stretch tent beside a pool at dusk", pops: [{ img: "events-quote", left: 4.04, top: 72.41, width: 12.09, kind: "cut" }] },
      { say: "The quote form", img: "events-designer", alt: "A 3D tent surrounded by choices of event, colour, sides and guests" },
    ],
  },
  {
    id: "agency",
    layout: "half",
    who: "A PR agency's website",
    bar: "website",
    value: 24,
    suffix: " hours",
    line: "to build, in English and in Chinese",
    shots: [
      { say: "The entrance", img: "agency-home", alt: "An opera performer mid-leap on deep red", pops: [{ img: "agency-dancer", left: 62.1, top: 12.06, width: 31.09, kind: "cut" }] },
      { say: "The work", img: "agency-work", alt: "A fan of event photographs" },
      { say: "More of it", img: "agency-more", alt: "Another fan of event photographs" },
    ],
  },
  {
    id: "trees",
    layout: "flip",
    who: "A Christmas tree shop",
    bar: "quote form",
    value: 45,
    suffix: " hours",
    line: "of calls, quotes, and invoices saved every December. Built in two days",
    shots: [
      { say: "Choose a tree", img: "trees-silver", alt: "A six foot tree in silver, priced at 720 pounds" },
      { say: "Change your mind", img: "trees-gold", alt: "An eight foot tree in gold, priced at 1,230 pounds" },
      { say: "The price keeps up", img: "trees-red", alt: "An eight foot tree in red" },
    ],
  },
  {
    id: "garden",
    layout: "wide",
    who: "A guide to gardens and castles",
    bar: "mobile apps",
    value: 2,
    suffix: " apps",
    line: "one for the visitors, one for the people who look after the place",
    shots: [
      { say: "In a visitor's pocket", phones: ["phone-2", "phone-1", "phone-3"], alt: "Three phones: a trail, a map of a castle's grounds, and a story to listen to" },
      { say: "In the head gardener's", phones: ["phone-6", "phone-7", "phone-8"], alt: "Three phones: a heatmap of visitors, live insights, and busy times" },
    ],
  },
];

/** Paper tags on the tree shop's stage: the price that keeps up with the tree. */
const TAGS = ["£720", "£1,230", "£1,230"];

function Stage({ p }: { p: Project }) {
  const [at, setAt] = useState(0);
  const [awake, setAwake] = useState(false);
  const [ref, seen] = useSeen<HTMLLIElement>(0.45);
  const [run, setRun] = useState(0);
  const calm = useRef(false);
  const slides = useRef(false);

  useEffect(() => {
    calm.current = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    slides.current = window.matchMedia("(hover: none), (max-width: 760px)").matches;
    if (calm.current || !slides.current) return;
    // No mouse to hover with, so each one plays from the start whenever its picture arrives.
    const el = ref.current?.querySelector(".stage");
    if (!el) return;
    let on = false;
    const io = new IntersectionObserver(
      ([e]) => {
        const next = e.intersectionRatio >= 0.7 || (on && e.intersectionRatio > 0.3);
        if (next === on) return;
        on = next;
        setAwake(on);
        if (!on) return;
        setAt(0);
        setRun((n) => n + 1);
      },
      { threshold: [0.3, 0.7] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  useEffect(() => {
    if (seen && !slides.current) setRun((n) => n + 1);
  }, [seen]);

  useEffect(() => {
    if (!awake || calm.current) return;
    const id = window.setInterval(() => setAt((n) => (n + 1) % p.shots.length), slides.current ? 2000 : 2400);
    return () => window.clearInterval(id);
  }, [awake, at, p.shots.length]);

  const mouse = (on: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || slides.current) return;
    setAwake(on);
    if (on) setRun((n) => n + 1);
  };

  return (
    <li ref={ref} className={`project ${p.layout}${awake ? " awake" : ""}`} onPointerEnter={mouse(true)} onPointerLeave={mouse(false)}>
      <div className={`stage${p.shots[0].phones ? " stage-phones" : ""}`}>
        <div className="frame">
          <div className="bar" aria-hidden="true">
            <i className="dia" />
            {p.bar}
          </div>
          <div className="screen">
            {p.shots.map((s, i) =>
              s.img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src(s.img)} alt={i === at ? s.alt : ""} className={i === at ? "on" : ""} />
              ) : null,
            )}
          </div>
        </div>
        {p.shots.map((s, i) =>
          s.phones ? (
            <div key={i} className={`fan${i === at ? " on" : ""}`} role={i === at ? "img" : undefined} aria-label={i === at ? s.alt : undefined}>
              {s.phones.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={f} src={src(f)} alt="" />
              ))}
            </div>
          ) : null,
        )}
        {/* Pops sit over the screen area, below the bar. */}
        <div className="pops" aria-hidden="true">
          {p.shots.flatMap((s, i) =>
            (s.pops ?? []).map((q) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={q.img} src={src(q.img)} alt="" className={`pop ${q.kind}${i === at ? " on" : ""}`} style={{ left: `${q.left}%`, top: `${q.top}%`, width: `${q.width}%` }} />
            )),
          )}
          {p.id === "trees" && (
            <span key={at} className="tag">
              {TAGS[at]}
            </span>
          )}
        </div>
        {p.stamp && (
          <span className="stage-stamp">
            <i className="dia" /> {p.stamp}
          </span>
        )}
      </div>
      <div className="project-text">
        <p className="piece-who">{p.who}</p>
        <p className="piece-fig">
          <CountUp key={slides.current ? run : 0} value={p.value} prefix={p.prefix} suffix={p.suffix} />
        </p>
        <p className="typed">
          <Typed text={p.line} run={run} />
        </p>
        <ul className="says">
          {p.shots.map((s, i) => (
            <li key={s.say}>
              <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                <i className="dia" />
                {s.say}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export default function Projects() {
  return (
    <>
      <div className="projects-band">
        {/* A grid on a laptop, a row to swipe along on a phone. */}
        <ul className="projects">
          {PROJECTS.map((p) => (
            <Stage key={p.id} p={p} />
          ))}
        </ul>
      </div>
      <p className="websites-sum">
        Our websites are set to save the clients behind them <CountUp value={20650} prefix="£" /> a year in running costs.
      </p>
    </>
  );
}
