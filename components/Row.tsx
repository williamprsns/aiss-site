"use client";

import { useEffect, useRef, useState } from "react";

/** A row to slide along. Fingers and trackpads just push it; a mouse gets two buttons. */
export default function Row({ className, label, children }: { className: string; label: string; children: React.ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [end, setEnd] = useState({ back: false, on: true });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const look = () => setEnd({ back: el.scrollLeft > 8, on: el.scrollLeft < el.scrollWidth - el.clientWidth - 8 });
    look();
    el.addEventListener("scroll", look, { passive: true });
    const size = new ResizeObserver(look);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", look);
      size.disconnect();
    };
  }, []);

  // Move by as many whole cards as fit, so nothing is skipped.
  const go = (way: 1 | -1) => {
    const el = row.current;
    if (!el || el.children.length < 2) return;
    const [a, b] = [el.children[0], el.children[1]].map((c) => (c as HTMLElement).offsetLeft);
    const pad = parseFloat(getComputedStyle(el).paddingLeft);
    const step = Math.max(1, Math.floor((el.clientWidth - pad) / (b - a))) * (b - a);
    el.scrollBy({ left: way * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="row-box">
      <div className="row-nav">
        {([[-1, "Back", end.back], [1, "Next", end.on]] as const).map(([way, name, can]) => (
          <button key={name} type="button" aria-label={`${name}: ${label}`} disabled={!can} onClick={() => go(way)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={way > 0 ? "M5 12h13M12.500 6l6 6-6 6" : "M19 12H6M11.500 6l-6 6 6 6"} />
            </svg>
          </button>
        ))}
      </div>
      <ul ref={row} className={`row ${className}`} aria-label={label} tabIndex={0}>
        {children}
      </ul>
    </div>
  );
}
