"use client";

import { useEffect, useId, useRef, useState } from "react";
import { WM } from "@/lib/wordmark";
import { LINKS } from "@/lib/links";

type Tone = "light" | "dark";

/**
 * The AISS wordmark, letter by letter. Folded, only the A and its diamond remain; unfolding,
 * the I-beam and the two Ss type themselves back out. The diamond flips every time.
 */
export function Wordmark({ folded, tone, className }: { folded: boolean; tone: Tone; className?: string }) {
  const id = useId();
  const ink = tone === "light" ? "#FFFFFF" : "#13233A";
  const shadow = tone === "light" ? "#2C4363" : "#C3CEDA";
  const diamond = tone === "light" ? "#5FBF95" : "#1F6B4F";
  const letters: [keyof typeof WM, number][] = [
    ["I", 0],
    ["S1", 1],
    ["S2", 2],
  ];
  return (
    <span className={`wm${folded ? " folded" : ""}${className ? ` ${className}` : ""}`}>
      <svg viewBox="-10 -10 236.8 123" aria-hidden="true">
        <g className="wm-a">
          <path d={WM.A} fill={shadow} transform="translate(1.6 1.6)" />
          <path d={WM.A} fill={ink} />
        </g>
        {letters.map(([k, n]) => (
          <g key={k} className="wm-l" style={{ ["--n" as string]: n }}>
            <path d={WM[k]} fill={shadow} transform="translate(1.6 1.6)" />
            <path d={WM[k]} fill={ink} />
          </g>
        ))}
        {/* The A as it is on the phone icon, shown once folded. */}
        <g className="wm-icon">
          <mask id={`${id}m`}>
            <rect x="-10" y="-10" width="120" height="123" fill="#fff" />
            <path d="M42 46 L56 61.5 L42 77 L28 61.5Z" fill="#000" />
          </mask>
          <g mask={`url(#${id}m)`} fillRule="evenodd">
            <path d={WM.icon} fill={shadow} transform="translate(1.6 1.6)" />
            <path d={WM.icon} fill={ink} />
          </g>
          <path d="M42 49.5 L52.5 61.5 L42 73.5 L31.5 61.5Z" fill={diamond} />
        </g>
        <g className="wm-d">
          <path d={WM.diamond} fill={diamond} />
        </g>
      </svg>
      <span className="sr-only">AISS</span>
    </span>
  );
}

/**
 * The header's mark. Folds to the A as you read down the page, and unfolds the moment you
 * scroll back up, reach the top, or point at it.
 */
export function HeaderMark() {
  const [folded, setFolded] = useState(false);
  const [hover, setHover] = useState(false);
  // At the end of the film on the home page, the A of ASK flies in and the rest types itself out from it.
  const [film, setFilm] = useState<"" | "away" | "land">("");
  useEffect(() => {
    let typing = 0;
    const hear = (e: Event) => {
      const what = (e as CustomEvent<"away" | "land">).detail;
      window.clearTimeout(typing);
      setFilm(what);
      if (what === "land") typing = window.setTimeout(() => setFilm(""), 90);
    };
    window.addEventListener("aiss:mark", hear);
    return () => {
      window.removeEventListener("aiss:mark", hear);
      window.clearTimeout(typing);
    };
  }, []);

  // Measured from where the reader last turned round, not frame by frame: a slow nudge on a
  // trackpad still counts, and one jumpy frame doesn't.
  useEffect(() => {
    const ENOUGH = 16;
    let raf = 0;
    let isFolded = false;
    let turn = window.scrollY;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      document.documentElement.classList.toggle("head-solid", y > 72); // over the film the menu is only words
      turn = isFolded ? Math.max(turn, y) : Math.min(turn, y);
      const next = y >= 120 && (isFolded ? y > turn - ENOUGH : y > turn + ENOUGH);
      if (next === isFolded) return;
      isFolded = next;
      turn = y;
      setFolded(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    if (window.scrollY >= 120) turn = 0;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("head-folded", folded);
  }, [folded]);

  return (
    <a
      href={LINKS.home}
      aria-label="AISS home"
      className={film ? `brand ${film}` : "brand"}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <Wordmark folded={film !== "" || (folded && !hover)} tone="light" />
    </a>
  );
}

/** The footer's mark: folded until it scrolls into view, then types itself out. */
export function FooterMark() {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.8 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref}>
      <Wordmark folded={!seen} tone="dark" className="wm-foot" />
    </span>
  );
}
