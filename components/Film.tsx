"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";

/**
 * The front of the site: a rainy window, a desk where nobody is sitting, and small jobs getting done until morning.
 * The headline is there from the first second, gives way to the words, and comes back at dawn. "night shift" is written into the glass of the film itself (tools/film).
 * It loops while it can be seen, and waits while it can't.
 * The words are type on the page, not part of the video, so they stay sharp and can change without a new film.
 */

// `at` is in seconds of the film. A cue lasts until the next one.
type Cue = { at: number; show: "headline" | "word" | "nothing"; lines?: string[]; under?: string; quick?: boolean };
const CUES: Cue[] = [
  { at: 0, show: "headline" },
  { at: 3.5, show: "nothing" },
  { at: 4.7, show: "word", lines: ["FRONTIER", "AI"] }, // the lamp clicks on
  { at: 7.3, show: "nothing" },
  // The small jobs, gone in a blink. The phone wakes as its word arrives.
  { at: 7.55, show: "word", lines: ["WEBSITES"], quick: true },
  { at: 8.3, show: "word", lines: ["FILE", "SORTING"], quick: true },
  { at: 9.05, show: "word", lines: ["MOBILE", "APPS"], quick: true },
  { at: 9.8, show: "word", lines: ["FINANCE", "TOOLS"], quick: true },
  { at: 10.55, show: "word", lines: ["AUTOMATIONS"] }, // the envelopes stack themselves
  { at: 13.55, show: "word", lines: ["AI", "AGENTS"] }, // the light finds its way along the cable
  { at: 16.55, show: "word", lines: ["CUSTOM", "SOFTWARE"] }, // the cards snap into a grid
  { at: 19.55, show: "word", lines: ["CYBERSECURITY"], under: "and password managers" }, // the keys settle
  { at: 22.3, show: "nothing" }, // the mug fills itself, and nobody says a word
  { at: 26.2, show: "word", lines: ["ANYTHING", "REPETITIVE"] }, // morning
  { at: 28.6, show: "headline" },
];
const LAST = CUES.length - 1;
const at = (t: number) => CUES.reduce((found, c, i) => (t >= c.at ? i : found), 0);

const DIR = PREVIEW ? "film/" : "/film/";

type State = "waiting" | "playing" | "paused";

export default function Film({ children }: { children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false); // someone pressed pause, so scrolling back must not start it again
  const [cut, setCut] = useState<"wide" | "phone" | null>(null);
  const [cue, setCue] = useState(0);
  const [state, setState] = useState<State>("waiting");
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setCue(LAST);
      return;
    }
    setCut(window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "phone" : "wide");
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v || !cut) return;
    v.muted = true;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!stopped.current) v.play().catch(() => setState("paused"));
      },
      { threshold: 0.15 },
    );
    seen.observe(v.closest("section")!);
    let raf = 0;
    const tick = () => {
      setCue(at(v.currentTime));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
    };
  }, [cut]);

  const press = () => {
    const v = video.current;
    if (!v) return;
    stopped.current = state === "playing";
    if (stopped.current) v.pause();
    else v.play().catch(() => setState("paused"));
  };

  const now = CUES[cue];
  const name = state === "playing" ? "Pause the film" : "Play the film";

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
              preload="auto"
              className={state === "waiting" ? undefined : "on"}
              onPlaying={() => setState("playing")}
              onPause={() => setState("paused")}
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

      <div className="wrap film-foot">
        {children}
        {cut && (
          <button type="button" className="film-button" onClick={press} aria-label={name} title={name}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {state === "playing" ? (
                <path d="M8 6v12M16 6v12" />
              ) : (
                <path className="solid" d="M9 6l9 6-9 6z" />
              )}
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}
