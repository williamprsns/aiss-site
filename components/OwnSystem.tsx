"use client";

import { useEffect, useState } from "react";
import { PREVIEW, TEAM_DEMO } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

const src = (img: string) => `${PREVIEW ? "" : "/"}work/${img}.webp`;
const SCREENS = ["real-pipeline", "real-finances", "real-emails", "real-vault"];

/** Our own system on a real screen, changing by itself. Not a list of its pages: that made it look like all we can build. */
export default function OwnSystem() {
  const [ref, seen] = useSeen<HTMLAnchorElement>(0.3);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!seen || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setAt((n) => (n + 1) % SCREENS.length), 3200);
    return () => window.clearInterval(t);
  }, [seen]);
  return (
    <a ref={ref} className="own" href={TEAM_DEMO("/")} aria-label="Open the live demo of our own system">
      <span className="own-screen">
        {SCREENS.map((s, i) => (
          <img key={s} src={src(s)} alt="" loading="lazy" className={i === at ? "on" : undefined} />
        ))}
      </span>
      <span className="own-foot" />
    </a>
  );
}
