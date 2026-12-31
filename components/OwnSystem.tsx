"use client";

import { useEffect, useState } from "react";
import { PREVIEW, TEAM_DEMO } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

const src = (img: string) => `${PREVIEW ? "" : "/"}work/${img}.webp`;

/** Our own system at work. Each screen drifts in on the part that matters, and the line says what it gave somebody back. */
const SCREENS = [
  { img: "real-emails", at: "32% 58%", line: "every inbox, sorted before nine" },
  { img: "real-pipeline", at: "62% 45%", line: "nobody forgot to ring them back" },
  { img: "real-finances", at: "74% 52%", line: "paid on time, and nobody had to ask twice" },
  { img: "real-vault", at: "58% 50%", line: "someone left on Friday. so did their passwords" },
];

export default function OwnSystem() {
  const [ref, seen] = useSeen<HTMLAnchorElement>(0.3);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!seen || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setAt((n) => (n + 1) % SCREENS.length), 4200);
    return () => window.clearInterval(t);
  }, [seen]);
  return (
    <a ref={ref} className="own" href={TEAM_DEMO("/")} aria-label="Open the live demo of our own system">
      <span className="own-screen">
        {SCREENS.map((s, i) => (
          <img key={s.img} src={src(s.img)} alt="" loading="lazy" style={{ transformOrigin: s.at }} className={seen && i === at ? "on" : i === 0 && !seen ? "first" : undefined} />
        ))}
      </span>
      <span className="own-foot" />
      <span className="own-line" key={at}>
        {SCREENS[at].line.toLowerCase()}
      </span>
    </a>
  );
}
