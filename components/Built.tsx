"use client";

import { useEffect, useState } from "react";
import built from "@/data/built.json";
import { LINKS } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

const ALL = built.groups.flatMap((g) => g.items);
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * How many things we've built, counted out loud: the number races through the real list, naming each one,
 * and stops at the end. Then it keeps turning them over. The number is the length of data/built.json.
 */
export default function Built({ open = false }: { open?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.4);
  const [n, setN] = useState(ALL.length);
  const [counted, setCounted] = useState(false);
  const [show, setShow] = useState(ALL.length - 1);
  const [list, setList] = useState(open);
  const [held, setHeld] = useState(false);
  const [touched, setTouched] = useState(false);

  // Forty-odd lines is a long way to scroll on a phone, so there the list always starts folded.
  useEffect(() => {
    if (open && window.matchMedia("(max-width: 760px)").matches) setList(false);
  }, [open]);

  useEffect(() => {
    if (!seen) return;
    if (calm()) return setCounted(true);
    let i = 0;
    let t = 0;
    const step = () => {
      i += 1;
      setN(i);
      setShow(i - 1);
      if (i < ALL.length) t = window.setTimeout(step, 26 + 190 * Math.pow(i / ALL.length, 7));
      else setCounted(true);
    };
    step();
    return () => window.clearTimeout(t);
  }, [seen]);

  useEffect(() => {
    if (!counted || held || calm()) return;
    const t = window.setInterval(() => setShow((s) => (s + 1) % ALL.length), 2600);
    return () => window.clearInterval(t);
  }, [counted, held]);

  return (
    <div className="tally" ref={ref}>
      <div className="tally-top">
        <p className="tally-count">
          <span className="sr-only">{ALL.length} things built and running</span>
          <span aria-hidden="true" className={`num${counted ? " landed" : ""}`}>{n}</span>
          <span aria-hidden="true" className="tally-unit">things built and running, still counting</span>
        </p>
        <p className="tally-now" aria-hidden="true" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
          <span className="tally-no">no. {show + 1}</span>
          <span key={show} className={counted ? "tally-flip" : undefined}>{ALL[show]}</span>
        </p>
        <button type="button" className="tally-more" aria-expanded={list} onClick={() => { setTouched(true); setList((l) => !l); }}>
          <i className="dia" />
          {list ? "Fold the list away" : "Prove it"}
        </button>
      </div>
      {list && (
        <div className={`tally-list${touched ? "" : " unasked"}`}>
          {built.groups.map((g) => (
            <section key={g.name}>
              <h3>
                {g.name} <span className="num">{g.items.length}</span>
              </h3>
              <ul>
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h3>Next</h3>
            <ul>
              <li>
                <a href={LINKS.contact}>Number {ALL.length + 1}, whatever you ask for</a>
              </li>
            </ul>
          </section>
        </div>
      )}
      <p className="tally-few">A few examples:</p>
    </div>
  );
}
