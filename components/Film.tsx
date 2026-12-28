"use client";

import { useEffect, useRef, useState } from "react";
import { useAgentCount } from "@/lib/agents";
import { drawFilm } from "@/lib/frames";
import { PREVIEW } from "@/lib/links";
import { WM } from "@/lib/wordmark";

/**
 * The front of the site: a rainy window, a desk where nobody is sitting, and small jobs getting done until morning.
 * It opens on the window alone, the words come one by one, and "You ask. It's done" arrives with the morning,
 * with the tick on the glass between the asking and the doing. At dawn "night shift" is written into the glass of the film itself (tools/film).
 * It loops while it can be seen, and waits while it can't.
 * The words are type on the page, not part of the video, so they stay sharp and can change without a new film.
 */

// `at` is in seconds of the film. A cue lasts until the next one.
type Cue = { at: number; show: "word" | "ask" | "done" | "mark" | "nothing"; lines?: string[]; under?: string; count?: boolean };
const CUES: Cue[] = [
  { at: 0, show: "nothing" }, // the window, and nothing else
  { at: 2.5, show: "word", lines: ["FRONTIER", "AI"] }, // the lamp clicks on
  { at: 5.1, show: "nothing" },
  { at: 5.35, show: "word", lines: ["AUTOMATIONS"] }, // the envelopes stack themselves
  { at: 8.35, show: "word", lines: ["AGENTS"], count: true }, // the light finds its way along the cable
  { at: 11.35, show: "word", lines: ["CUSTOM", "SOFTWARE"] }, // the cards snap into a grid
  { at: 14.35, show: "word", lines: ["CYBERSECURITY"], under: "and password managers" }, // the keys settle
  { at: 17.1, show: "nothing" }, // the mug fills itself, and nobody says a word
  { at: 20.85, show: "word", lines: ["ANYTHING", "REPETITIVE"] }, // morning
  { at: 22.95, show: "ask" }, // then the tick is drawn on the glass
  { at: 24.85, show: "done" }, // as the sun reaches the raindrops
  { at: 28.1, show: "mark" }, // the A of ASK, which was the logo's all along, glides home
  { at: 31.7, show: "nothing" }, // morning melts back into night
];
const REST = CUES.findIndex((c) => c.show === "done"); // where the page settles if the film can't play
const at = (t: number) => CUES.reduce((found, c, i) => (t >= c.at ? i : found), 0);

// Raise this with every new cut, so nobody sees an old film under new timings.
const CUT = PREVIEW ? "" : "?v=4";
const DIR = PREVIEW ? "film/" : "/film/";

/** The logo's A at the weight of the big words. */
function BoldA() {
  return (
    <svg viewBox="0 -4 84 104" aria-hidden="true">
      <mask id="film-a-gap">
        <rect x="-10" y="-10" width="104" height="120" fill="#fff" />
        <path d="M42 46 L56 61.5 L42 77 L28 61.5Z" fill="#000" />
      </mask>
      <path fillRule="evenodd" d={WM.icon} fill="currentColor" mask="url(#film-a-gap)" />
      <path d="M42 49.5 L52.5 61.5 L42 73.5 L31.5 61.5Z" fill="#5FBF95" />
    </svg>
  );
}

/** The real number of agents, read live. Runs up fast once and lands; its full width is held from the start, so nothing shifts. */
function Count({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const step = () => {
      const k = Math.min((performance.now() - t0) / 1000, 1);
      setN(Math.round(to * (1 - (1 - k) ** 4)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <b className="film-count">
      <i>{to}</i>
      <b>{n}</b>
    </b>
  );
}

export default function Film({ children }: { children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const spot = useRef(0); // how far in we are, kept when the film changes shape
  const [cut, setCut] = useState<"wide" | "phone" | null>(null);
  const [cue, setCue] = useState(0);
  // "video" is the ordinary way. "drawn" is for phones that refuse to start one. "touch" is the last resort: it starts on a touch.
  const [way, setWay] = useState<"video" | "drawn" | "touch">("video");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setCue(REST);
      return;
    }
    // Follows the window: turn a phone or shrink a browser, and the right film carries on from the same moment.
    const tall = window.matchMedia("(max-aspect-ratio: 4/5)");
    const pick = () => setCut(tall.matches ? "phone" : "wide");
    pick();
    tall.addEventListener("change", pick);
    return () => tall.removeEventListener("change", pick);
  }, []);

  // Nobody ever presses play. If a phone refuses (Low Power Mode does this), we draw the film ourselves instead.
  useEffect(() => {
    const v = video.current;
    if (!v || !cut || way === "drawn") return;
    const from = spot.current;
    const resume = () => {
      if (from > 0) v.currentTime = from;
    };
    v.addEventListener("loadedmetadata", resume, { once: true });
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", ""); // React leaves this off, and iPhones look for it
    v.setAttribute("webkit-playsinline", "");
    let seen = true;
    const go = () => {
      if (seen && v.paused && !document.hidden) {
        v.play().catch((e) => {
          if (e?.name === "NotAllowedError" && way === "video") setWay("drawn");
        });
      }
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
    const nudges = ["touchend", "click", "pointerdown", "scroll", "keydown", "pageshow"];
    nudges.forEach((n) => window.addEventListener(n, go, { passive: true }));
    document.addEventListener("visibilitychange", go);
    v.addEventListener("canplay", go);
    go();
    const late = window.setTimeout(() => v.currentTime === 0 && setCue(REST), 3000); // never a silent window
    let raf = 0;
    const tick = () => {
      if (!v.paused && v.readyState > 1) {
        spot.current = v.currentTime;
        setCue(at(v.currentTime));
      }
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
      v.removeEventListener("loadedmetadata", resume);
    };
  }, [cut, way]);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !cut || way !== "drawn") return;
    let seen = true;
    const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.05 });
    watch.observe(c.closest("section")!);
    let begun = false;
    const late = window.setTimeout(() => !begun && setCue(REST), 4000); // never a silent window
    const stop = drawFilm(c, `${DIR}${cut}.mp4${CUT}`, `${DIR}${cut}.json${CUT}`, {
      from: spot.current,
      running: () => seen && !document.hidden,
      onTime: (t) => {
        begun = true;
        spot.current = t;
        setCue(at(t));
      },
      onFail: () => setWay("touch"),
    });
    return () => {
      window.clearTimeout(late);
      watch.disconnect();
      stop();
    };
  }, [cut, way]);

  const now = CUES[cue];
  const agents = useAgentCount();

  // The A in ASK is the logo's A from the moment it is written. At the end the other letters go, and it glides to the corner.
  const letter = useRef<HTMLElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (now.show !== "mark") return;
    const from = letter.current;
    const fly = flyer.current;
    const goal = document.querySelector<SVGPathElement>(".brand .wm-a path:last-child");
    if (!from || !fly || !goal || document.documentElement.classList.contains("head-solid")) return;
    const a = from.getBoundingClientRect();
    const b = goal.getBoundingClientRect(); // 100 tall in the logo's own units; the bold A stands 4 taller
    const size = (b.height * 1.04) / a.height;
    Object.assign(fly.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });

    const tell = (what: "away" | "land") => window.dispatchEvent(new CustomEvent("aiss:mark", { detail: what }));
    tell("away");
    from.style.visibility = "hidden";
    const glide = { delay: 250, duration: 1700, fill: "both" as const };
    const [bold, fine] = Array.from(fly.children);
    const moves = [
      fly.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1, fill: "both" }),
      fly.animate([{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - b.height * 0.04 - a.top}px) scale(${size})` }], {
        ...glide,
        easing: "cubic-bezier(0.45, 0, 0.2, 1)",
      }),
      // On the way it thins to the weight of the logo, too slowly to notice, so nothing changes when it lands.
      bold.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.9 }, { opacity: 0, offset: 1 }], glide),
      fine.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1, offset: 0.5 }, { opacity: 1, offset: 1 }], glide),
    ];
    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      tell("land");
    };
    const home = window.setTimeout(land, 1970);
    const clear = window.setTimeout(() => moves[0].cancel(), 2010);
    return () => {
      window.clearTimeout(home);
      window.clearTimeout(clear);
      land();
      moves.forEach((m) => m.cancel());
      from.style.visibility = "";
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
          {cut && way === "drawn" && <canvas ref={canvas} aria-hidden="true" />}
          {cut && way !== "drawn" && (
            <video
              ref={video}
              src={`${DIR}${cut}.mp4${CUT}`}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              disablePictureInPicture
            />
          )}
        </div>
      </div>

      <div className="film-fly" ref={flyer} aria-hidden="true">
        <BoldA />
        <svg viewBox="0 -4 84 104">
          <path d={WM.A} fill="#fff" />
          <path d={WM.diamond} fill="#5FBF95" />
        </svg>
      </div>

      <div className="wrap film-body">
        <div className="film-end">
        <h1 className="film-word film-line" aria-label="You ask. It’s done">
          <span>
            You{" "}
            <b className="film-a" ref={letter}>
              <i>a</i>
              <BoldA />
            </b>
            sk.
          </span>{" "}
          <span>
            It&rsquo;s done
            <i className="dia" />
          </span>
        </h1>
        <p className="film-also">websites, apps, dashboards, and more</p>
        </div>
        {now.show === "word" && (
          <p className="film-word" key={cue} aria-hidden="true">
            {now.lines!.map((l, i) => (
              <span key={l}>
                {i === 0 && now.count && <Count to={agents} />}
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
