"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";

/**
 * The front of the site: a rainy window, a desk where nobody is sitting, and small jobs getting done until morning.
 * It opens on the window alone, the words come one by one, and the headline arrives with the morning. "night shift" is written into the glass of the film itself (tools/film).
 * It loops while it can be seen, and waits while it can't.
 * The words are type on the page, not part of the video, so they stay sharp and can change without a new film.
 */

// `at` is in seconds of the film. A cue lasts until the next one.
type Cue = { at: number; show: "headline" | "word" | "nothing"; lines?: string[]; under?: string; quick?: boolean };
const CUES: Cue[] = [
  { at: 0, show: "nothing" }, // the window, and "night shift" for a moment
  { at: 4, show: "word", lines: ["FRONTIER", "AI"] }, // the lamp clicks on
  { at: 6.6, show: "nothing" },
  // The small jobs, gone in a blink. The phone wakes as its word arrives.
  { at: 6.85, show: "word", lines: ["WEBSITES"], quick: true },
  { at: 7.6, show: "word", lines: ["FILE", "SORTING"], quick: true },
  { at: 8.35, show: "word", lines: ["MOBILE", "APPS"], quick: true },
  { at: 9.1, show: "word", lines: ["FINANCE", "TOOLS"], quick: true },
  { at: 9.85, show: "word", lines: ["AUTOMATIONS"] }, // the envelopes stack themselves
  { at: 12.85, show: "word", lines: ["AI", "AGENTS"] }, // the light finds its way along the cable
  { at: 15.85, show: "word", lines: ["CUSTOM", "SOFTWARE"] }, // the cards snap into a grid
  { at: 18.85, show: "word", lines: ["CYBERSECURITY"], under: "and password managers" }, // the keys settle
  { at: 21.6, show: "nothing" }, // the mug fills itself, and nobody says a word
  { at: 25.5, show: "word", lines: ["ANYTHING", "REPETITIVE"] }, // morning
  { at: 27.9, show: "headline" },
  { at: 31.3, show: "nothing" }, // morning melts back into night
];
const REST = CUES.findIndex((c) => c.show === "headline"); // where the page settles if the film can't play
const at = (t: number) => CUES.reduce((found, c, i) => (t >= c.at ? i : found), 0);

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

  return (
    <section className="film" data-show={now.show}>
      <div className="film-stage" aria-hidden="true">
        <div className="film-frame">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={`${DIR}phone-${still ? "last" : "first"}.webp`} />
            <img src={`${DIR}wide-${still ? "last" : "first"}.webp`} alt="" />
          </picture>
          {cut && (
            <video
              ref={video}
              src={`${DIR}${cut}.mp4`}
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

      <div className="wrap film-body">
        <div className="film-head">
          <h1 className="hero-title">
            You ask.
            <br />
            <span className="hero-done">
              It&rsquo;s done
              <i className="dia" />
            </span>
          </h1>
          <p className="hero-lede">Frontier AI and automation, built around how your business already works.</p>
        </div>
        {now.show === "word" && (
          <p className={now.quick ? "film-word quick" : "film-word"} key={cue} aria-hidden="true">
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
