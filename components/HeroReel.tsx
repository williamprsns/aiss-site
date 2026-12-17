"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The hero: a request is typed, travels through audit, build and live as a tangled line
 * that straightens, and lands as done. Then the next one. Grown from the vision reel on
 * AISS Team, made bigger and quieter for the public site.
 */

const ASKS = [
  "Chase every invoice over 30 days.",
  "Put new orders straight into the spreadsheet.",
  "Send me the sales report every Monday at 8.",
  "Answer the delivery questions for us.",
  "Book the site visits around my diary.",
];

const STAGES = ["Audit", "Build", "Live"];

type Phase = "typing" | "travel" | "done";

export default function HeroReel() {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [stage, setStage] = useState(-1);
  const [count, setCount] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setTyped(ASKS[0].length);
      setStage(STAGES.length);
      setPhase("done");
    }
  }, []);

  useEffect(() => {
    if (reduced) return;
    const ask = ASKS[i % ASKS.length];
    let t: number;
    if (phase === "typing") {
      t =
        typed < ask.length
          ? window.setTimeout(() => setTyped((n) => n + 1), 30 + Math.random() * 45)
          : window.setTimeout(() => {
              setPhase("travel");
              setStage(0);
            }, 500);
    } else if (phase === "travel") {
      t =
        stage < STAGES.length
          ? window.setTimeout(() => setStage((s) => s + 1), 650)
          : window.setTimeout(() => {
              setPhase("done");
              setCount((c) => c + 1);
            }, 150);
    } else {
      t = window.setTimeout(() => {
        setI((n) => n + 1);
        setTyped(0);
        setStage(-1);
        setPhase("typing");
      }, 2800);
    }
    return () => window.clearTimeout(t);
  }, [phase, typed, stage, i, reduced]);

  const ask = ASKS[i % ASKS.length];
  const progress = phase === "typing" ? 0 : Math.min(1, Math.max(0, stage) / STAGES.length);

  return (
    <div className="reel" aria-hidden="true">
      <div className="reel-card">
        <div className="reel-from">
          <span>New request</span>
          <span className="reel-n">No. {String(count + 1).padStart(3, "0")}</span>
        </div>
        <p className="reel-ask">
          {ask.slice(0, typed)}
          {phase === "typing" && <span className="ibeam" />}
        </p>

        <div className="reel-track">
          <svg viewBox="0 0 300 40" preserveAspectRatio="none" className="reel-line">
            <path
              d="M0 20 C 18 2, 34 38, 52 20 S 88 2, 106 20 S 142 38, 160 20 S 196 2, 214 20 S 250 38, 268 20 L 300 20"
              className="reel-tangle"
              style={{ opacity: 1 - progress }}
            />
            <path
              d="M0 20 L 300 20"
              className="reel-straight"
              style={{ strokeDashoffset: 300 - 300 * progress }}
            />
          </svg>
          <ol className="reel-stages">
            {STAGES.map((s, k) => (
              <li key={s} className={stage > k ? "on" : stage === k ? "now" : ""}>
                <i className="dia" />
                {s}
              </li>
            ))}
          </ol>
        </div>

        <div className={`reel-done${phase === "done" ? " show" : ""}`}>
          <i className="dia dia-lg" />
          <span>Done</span>
        </div>
      </div>
    </div>
  );
}
