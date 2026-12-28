"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW } from "@/lib/links";

/**
 * The front of the site: a rainy window, a desk where nobody is sitting, and small jobs getting done until morning.
 * The headline is there from the first second, gives way to the words, and comes back at dawn. It plays once, then rests.
 * The words are type on the page, not part of the video, so they stay sharp and can change without a new film.
 */

// `at` is in seconds of the film. A cue lasts until the next one.
type Cue = { at: number; show: "headline" | "word" | "nothing"; lines?: string[] };
const CUES: Cue[] = [
  { at: 0, show: "headline" },
  { at: 3.5, show: "nothing" },
  { at: 4.7, show: "word", lines: ["FRONTIER", "AI"] },
  { at: 7.3, show: "nothing" },
  { at: 7.6, show: "word", lines: ["WEBSITES"] },
  { at: 9.1, show: "word", lines: ["MOBILE", "APPS"] },
  { at: 10.6, show: "word", lines: ["AUTOMATIONS"] },
  { at: 13.6, show: "word", lines: ["AI", "CONNECTORS"] },
  { at: 16.6, show: "word", lines: ["CRMs"] },
  { at: 18.0, show: "word", lines: ["OPS", "DASHBOARDS"] },
  { at: 19.6, show: "word", lines: ["PASSWORD", "MANAGERS"] },
  { at: 22.3, show: "nothing" }, // the mug fills itself, and nobody says a word
  { at: 27.4, show: "headline" },
];
const LAST = CUES.length - 1;
const at = (t: number) => CUES.reduce((found, c, i) => (t >= c.at ? i : found), 0);

const DIR = PREVIEW ? "film/" : "/film/";

type State = "waiting" | "playing" | "paused" | "ended";

export default function Film({ children }: { children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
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
    v.play().catch(() => setState("paused"));
    let raf = 0;
    const tick = () => {
      setCue(at(v.currentTime));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cut]);

  const press = () => {
    const v = video.current;
    if (!v) return;
    if (state === "playing") v.pause();
    else {
      if (state === "ended") v.currentTime = 0;
      v.play().catch(() => setState("paused"));
    }
  };

  const now = CUES[cue];
  const headline = now.show === "headline";
  const dawn = cue === LAST;
  const name = state === "playing" ? "Pause the film" : state === "ended" ? "Play the film again" : "Play the film";

  return (
    <section className="film" data-show={now.show} data-dawn={dawn || undefined}>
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
              playsInline
              preload="auto"
              className={state === "waiting" ? undefined : "on"}
              onPlaying={() => setState("playing")}
              onPause={(e) => !e.currentTarget.ended && setState("paused")}
              onEnded={() => setState("ended")}
            />
          )}
          <svg className="film-glass" viewBox="0 0 200 190">
            <text x="12" y="62">night</text>
            <text x="46" y="112">shift</text>
            <path d="M62 146 L84 170 L128 128" pathLength={1} />
          </svg>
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
          <p className="film-word" key={cue} aria-hidden="true">
            {now.lines!.map((l, i) => (
              <span key={l}>
                {l}
                {i === now.lines!.length - 1 && <i className="dia" />}
              </span>
            ))}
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
              ) : state === "ended" ? (
                <path d="M6.5 8.5A7 7 0 1 1 5 13M6.5 4.5v4h4" />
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
