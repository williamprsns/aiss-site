"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";
import { WM } from "@/lib/wordmark";

/**
 * The front of the site: a rainy window, a desk where nobody is sitting, and small jobs getting done until morning.
 * It opens on the window alone, the words come one by one, and "You ask. It's done" arrives with the morning,
 * with the tick on the glass between the asking and the doing. "night shift" is written into the glass of the film itself (tools/film).
 * It loops while it can be seen, and waits while it can't.
 * The words are type on the page, not part of the video, so they stay sharp and can change without a new film.
 */

// `at` is in seconds of the film. A cue lasts until the next one.
type Cue = { at: number; show: "word" | "ask" | "done" | "mark" | "nothing"; lines?: string[]; under?: string };
const CUES: Cue[] = [
  { at: 0, show: "nothing" }, // the window, and "night shift" for a moment
  { at: 4, show: "word", lines: ["FRONTIER", "AI"] }, // the lamp clicks on
  { at: 6.6, show: "nothing" },
  { at: 6.85, show: "word", lines: ["AUTOMATIONS"] }, // the envelopes stack themselves
  { at: 9.85, show: "word", lines: ["AI", "AGENTS"] }, // the light finds its way along the cable
  { at: 12.85, show: "word", lines: ["CUSTOM", "SOFTWARE"], under: "websites, apps, finance tools, and file sorting" }, // the cards snap into a grid, and stay a second longer
  { at: 16.85, show: "word", lines: ["CYBERSECURITY"], under: "and password managers" }, // the keys settle
  { at: 19.6, show: "nothing" }, // the mug fills itself, and nobody says a word
  { at: 23.35, show: "word", lines: ["ANYTHING", "REPETITIVE"] }, // morning
  { at: 25.45, show: "ask" }, // then the tick is drawn on the glass
  { at: 27.35, show: "done" }, // as the sun reaches the raindrops
  { at: 29, show: "mark" }, // the A of ASK flies up and becomes the logo
  { at: 32.3, show: "nothing" }, // morning melts back into night
];
const REST = CUES.findIndex((c) => c.show === "done"); // where the page settles if the film can't play
const at = (t: number) => CUES.reduce((found, c, i) => (t >= c.at ? i : found), 0);

// Raise this with every new cut, so nobody sees an old film under new timings.
const CUT = PREVIEW ? "" : "?v=2";
const DIR = PREVIEW ? "film/" : "/film/";

export default function Film({ children }: { children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [cut, setCut] = useState<"wide" | "phone" | null>(null);
  const [cue, setCue] = useState(0);
  const [on, setOn] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setCue(REST);
      return;
    }
    setCut(window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "phone" : "wide");
  }, []);

  // Nobody ever presses play. If a phone refuses at first (low battery does this), any touch or scroll starts it.
  useEffect(() => {
    const v = video.current;
    if (!v || !cut) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", ""); // React leaves this off, and iPhones look for it
    v.setAttribute("webkit-playsinline", "");
    let seen = true;
    const go = () => {
      if (seen && v.paused && !document.hidden) v.play().catch(() => {});
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (seen) go();
        else v.pause();
      },
      { threshold: 0.05 },
    );
    watch.observe(v.closest("section")!);
    const nudges = ["touchstart", "pointerdown", "scroll", "keydown", "pageshow"];
    nudges.forEach((n) => window.addEventListener(n, go, { passive: true }));
    document.addEventListener("visibilitychange", go);
    v.addEventListener("canplay", go);
    go();
    const late = window.setTimeout(() => v.currentTime === 0 && setCue(REST), 3000); // never a silent window
    let raf = 0;
    const tick = () => {
      if (!v.paused) setCue(at(v.currentTime));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      watch.disconnect();
      nudges.forEach((n) => window.removeEventListener(n, go));
      document.removeEventListener("visibilitychange", go);
      v.removeEventListener("canplay", go);
    };
  }, [cut]);

  const now = CUES[cue];

  // The other letters go, the A turns into the logo's A, flies to the corner, and the logo types itself out there.
  const letter = useRef<HTMLElement>(null);
  const flyer = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (now.show !== "mark") return;
    const from = letter.current;
    const fly = flyer.current;
    const goal = document.querySelector<SVGPathElement>(".brand .wm-icon g path:last-child");
    const pen = document.createElement("canvas").getContext("2d");
    if (!from || !fly || !goal || !pen || document.documentElement.classList.contains("head-solid")) return;

    // Where the ink of the A really is: its box is taller than the letter.
    const css = getComputedStyle(from);
    pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    const ink = pen.measureText("A");
    const box = from.getBoundingClientRect();
    const high = ink.actualBoundingBoxAscent;
    const top = box.top + ink.fontBoundingBoxAscent - high;
    const middle = box.left + (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft) / 2;
    const shape = goal.getBBox();
    const wide = (high * shape.width) / shape.height;
    const end = goal.getBoundingClientRect();
    const left = middle - wide / 2;
    fly.setAttribute("viewBox", `${shape.x} ${shape.y} ${shape.width} ${shape.height}`);
    Object.assign(fly.style, { left: `${left}px`, top: `${top}px`, width: `${wide}px`, height: `${high}px` });

    const tell = (what: "away" | "land") => window.dispatchEvent(new CustomEvent("aiss:mark", { detail: what }));
    tell("away");
    const moves = [
      from.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 600, duration: 220, fill: "both" }),
      fly.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 440, duration: 260, fill: "both" }),
      fly.animate([{ transform: "none" }, { transform: `translate(${end.left - left}px, ${end.top - top}px) scale(${end.height / high})` }], {
        delay: 780,
        duration: 1350, // unhurried: it drifts off, travels, and settles
        easing: "cubic-bezier(0.5, 0, 0.15, 1)",
        fill: "both",
      }),
    ];
    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      tell("land");
      moves[1].cancel();
    };
    const done = window.setTimeout(land, 2150);
    return () => {
      window.clearTimeout(done);
      land();
      moves.forEach((m) => m.cancel());
    };
  }, [now.show]);

  return (
    <section className="film" data-show={now.show}>
      <div className="film-stage" aria-hidden="true">
        <div className="film-frame">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={`${DIR}phone-${still ? "last" : "first"}.webp${CUT}`} />
            <img src={`${DIR}wide-${still ? "last" : "first"}.webp${CUT}`} alt="" />
          </picture>
          {cut && (
            <video
              ref={video}
              src={`${DIR}${cut}.mp4${CUT}`}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              disablePictureInPicture
              className={on ? "on" : undefined}
              onPlaying={() => setOn(true)}
            />
          )}
        </div>
      </div>

      <svg className="film-fly" ref={flyer} aria-hidden="true">
        <mask id="film-fly-m">
          <rect x="-10" y="-10" width="120" height="123" fill="#fff" />
          <path d="M42 46 L56 61.5 L42 77 L28 61.5Z" fill="#000" />
        </mask>
        <g mask="url(#film-fly-m)" fillRule="evenodd">
          <path d={WM.icon} fill="#2C4363" transform="translate(1.6 1.6)" />
          <path d={WM.icon} fill="#fff" />
        </g>
        <path d="M42 49.5 L52.5 61.5 L42 73.5 L31.5 61.5Z" fill="#5FBF95" />
      </svg>

      <div className="wrap film-body">
        <h1 className="film-word film-line">
          <span>
            You <b ref={letter}>a</b>sk.
          </span>{" "}
          <span>
            It&rsquo;s done
            <i className="dia" />
          </span>
        </h1>
        {now.show === "word" && (
          <p className="film-word" key={cue} aria-hidden="true">
            {now.lines!.map((l, i) => (
              <span key={l}>
                {l}
                {i === now.lines!.length - 1 && <i className="dia" />}
              </span>
            ))}
            {now.under && <small>{now.under}</small>}
          </p>
        )}
      </div>

      <div className="wrap film-foot">{children}</div>
    </section>
  );
}
