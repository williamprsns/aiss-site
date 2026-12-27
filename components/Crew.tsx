"use client";

import { useEffect, useRef, useState } from "react";
import Agents, { CARDS, type Who } from "@/components/Agents";
import CountUp from "@/components/CountUp";
import { useAgentCount } from "@/lib/agents";
import { useSeen } from "@/lib/useTween";

// How many step outside. The rest are working.
const WIDE = 100, TALL = 50;

export default function Crew() {
  const n = useAgentCount();
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const [who, setWho] = useState<Who | null>(null);
  const [card, setCard] = useState(0);
  const held = useRef(0);

  // Somebody new steps forward every few seconds, unless a visitor has just called someone.
  useEffect(() => {
    if (!seen) return;
    let step = 0;
    const next = () => {
      if (performance.now() < held.current) return;
      setWho({ at: ((step * 0.382 + 0.3) % 0.7) + 0.15, row: 1 });
      setCard(step % CARDS.length);
      step += 1;
    };
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const first = window.setTimeout(next, still ? 0 : 900);
    const t = still ? 0 : window.setInterval(next, 5600);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [seen]);

  const meet = (at: Who) => {
    held.current = performance.now() + 9000;
    setWho(at);
    setCard((c) => (c + 1 + Math.floor(at.at * 97 + at.row) % (CARDS.length - 1)) % CARDS.length);
  };

  return (
    <>
      <h2 className="section-title">Ahead of the curve, and staying there</h2>
      <p className="section-lede">
        <CountUp value={n} className="crew-n" /> AI agents, each trained for one job. Every night one of them reads what the AI labs have released, and
        every week another goes looking for better tools. Press one to meet it.
      </p>
      <div ref={ref} className={`crew${seen ? " seen" : ""}`}>
        <Agents n={WIDE} cols={50} className="crew-wide" who={who} card={CARDS[card]} onMeet={meet} />
        <Agents n={TALL} cols={25} className="crew-tall" who={who} card={CARDS[card]} onMeet={meet} />
      </div>
    </>
  );
}
