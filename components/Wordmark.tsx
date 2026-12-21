"use client";

import { useEffect, useRef, useState } from "react";
import { WM } from "@/lib/wordmark";

type Tone = "light" | "dark";

/**
 * The AISS wordmark, letter by letter. Folded, only the A and its diamond remain; unfolding,
 * the I-beam and the two Ss type themselves back out. The diamond flips every time.
 */
export function Wordmark({ folded, tone, className }: { folded: boolean; tone: Tone; className?: string }) {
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
  const last = useRef(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - last.current;
      if (y < 120) setFolded(false);
      else if (dy > 6) setFolded(true);
      else if (dy < -6) setFolded(false);
      last.current = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    last.current = window.scrollY;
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
      href="/"
      aria-label="AISS home"
      className="brand"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <Wordmark folded={folded && !hover} tone="light" />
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
