"use client";

import { useEffect, useState } from "react";
import { useSeen } from "@/lib/useTween";

const MS = 750;

/** A figure that races up to its value the first time it is seen, then lands with a small snap. */
export default function CountUp({ value, prefix = "", suffix = "", className = "", decimals = 0 }: { value: number; prefix?: string; suffix?: string; className?: string; decimals?: number }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(0.6);
  const [shown, setShown] = useState(value);
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    if (!seen || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, now - t0) / MS);
      setShown(value * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setShown(value);
        setLanded(true);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value]);

  const say = (n: number) => `${prefix}${n.toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  return (
    <span ref={ref} className={`num ${landed ? "landed " : ""}${className}`}>
      <span className="sr-only">{say(value)}</span>
      <span aria-hidden="true">{say(shown)}</span>
    </span>
  );
}
