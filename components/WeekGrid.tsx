"use client";

import { useEffect, useRef, useState } from "react";

type Chore = { id: string; label: string; hours: number };
type Block = { chore: string; day: number; start: number; end: number };

// A composite week, built from jobs clients have actually brought us.
const CHORES: Chore[] = [
  { id: "invoices", label: "Chasing unpaid invoices", hours: 3 },
  { id: "orders", label: "Copying orders from email into a spreadsheet", hours: 4 },
  { id: "report", label: "Writing the weekly sales report", hours: 2 },
  { id: "questions", label: "Answering the same customer questions", hours: 5 },
  { id: "meetings", label: "Booking and rescheduling meetings", hours: 2 },
  { id: "logins", label: "Sorting out forgotten passwords and logins", hours: 1 },
];

const BLOCKS: Block[] = [
  { chore: "questions", day: 0, start: 9, end: 11 },
  { chore: "orders", day: 0, start: 11, end: 13 },
  { chore: "invoices", day: 1, start: 9, end: 12 },
  { chore: "orders", day: 1, start: 14, end: 16 },
  { chore: "questions", day: 2, start: 10, end: 12 },
  { chore: "meetings", day: 2, start: 14, end: 15 },
  { chore: "report", day: 3, start: 9, end: 11 },
  { chore: "questions", day: 3, start: 15, end: 16 },
  { chore: "logins", day: 3, start: 16, end: 17 },
  { chore: "meetings", day: 4, start: 11, end: 12 },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DAY_START = 9;
const DAY_END = 17;
const HOURS = DAY_END - DAY_START;
const TOTAL = CHORES.reduce((s, c) => s + c.hours, 0);

const tinyLabel: Record<string, string> = {
  invoices: "Invoices",
  orders: "Orders",
  report: "Report",
  questions: "Questions",
  meetings: "Diary",
  logins: "Logins",
};

const shortLabel: Record<string, string> = {
  invoices: "Chasing invoices",
  orders: "Copying orders",
  report: "Sales report",
  questions: "Same questions",
  meetings: "Rescheduling",
  logins: "Password resets",
};

export default function WeekGrid() {
  const stage = useRef<HTMLDivElement>(null);
  // How many chores have been handed over, 0 to CHORES.length.
  // Plays every time it scrolls into view; while it stays in view it holds
  // the finished week for 5 seconds, then starts again.
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setProgress(CHORES.length);
      return;
    }
    let timer: number | undefined;
    const stop = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
    };
    const run = () => {
      stop();
      setProgress(0);
      let n = 0;
      const step = () => {
        n += 1;
        setProgress(n);
        timer = window.setTimeout(n < CHORES.length ? step : run, n < CHORES.length ? 850 : 5000);
      };
      timer = window.setTimeout(step, 700);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) run();
        else {
          stop();
          setProgress(0);
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      stop();
      io.disconnect();
    };
  }, []);

  const doneCount = Math.floor(progress + 1e-6);
  const doneIds = new Set(CHORES.slice(0, doneCount).map((c) => c.id));
  const hoursBack = CHORES.slice(0, doneCount).reduce((s, c) => s + c.hours, 0);
  const choreLeft = TOTAL - hoursBack;

  // The tally counts up an hour at a time rather than jumping.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown === hoursBack) return;
    if (hoursBack === 0) {
      setShown(0);
      return;
    }
    const t = window.setTimeout(() => setShown((v) => v + (hoursBack > v ? 1 : -1)), hoursBack === 0 ? 0 : 140);
    return () => window.clearTimeout(t);
  }, [shown, hoursBack]);

  return (
    <section className="week" aria-labelledby="week-title">
      <div ref={stage} className="week-stage">
        <div className="week-sticky">
          <div className="week-copy">
            <h2 id="week-title" className="section-title">
              A week we keep being shown
            </h2>

            <ol className="chore-list">
              {CHORES.map((c) => {
                const done = doneIds.has(c.id);
                return (
                  <li key={c.id} className={done ? "is-done" : undefined}>
                    <span className="chore-name">{c.label}</span>
                    <span className="chore-hours">{c.hours}h</span>
                  </li>
                );
              })}
            </ol>

            <p className="week-tally" aria-live="polite">
              <span className="tally-back">{shown}</span>
              <span className="tally-of"> of {TOTAL} hours back this week</span>
            </p>
            <p className={`week-coda${doneCount === CHORES.length ? " is-shown" : ""}`}>
              Nearly half a working week, back. Every week.
            </p>
          </div>

          <figure className="calendar" aria-label={`A working week with ${choreLeft} hours of repetitive work left in it`}>
            <div className="cal-head" aria-hidden="true">
              <span />
              {DAYS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="cal-body" aria-hidden="true" style={{ ["--hours" as string]: HOURS }}>
              <div className="cal-times">
                {Array.from({ length: HOURS }, (_, i) => (
                  <span key={i}>{DAY_START + i}:00</span>
                ))}
              </div>
              {DAYS.map((d, day) => (
                <div key={d} className="cal-day">
                  {BLOCKS.filter((b) => b.day === day).map((b) => {
                    const done = doneIds.has(b.chore);
                    const order = BLOCKS.filter((x) => x.chore === b.chore).indexOf(b);
                    return (
                      <div
                        key={`${b.chore}-${b.start}`}
                        className={`cal-block${done ? " is-done" : ""}`}
                        style={{
                          top: `${((b.start - DAY_START) / HOURS) * 100}%`,
                          height: `${((b.end - b.start) / HOURS) * 100}%`,
                          ["--delay" as string]: `${order * 140}ms`,
                        }}
                      >
                        <span className="cal-free">
                          <span>Yours again</span>
                          <span className="cal-chore-h">{b.end - b.start}h</span>
                        </span>
                        <span className="cal-chore">
                          <span className="lbl-short">{shortLabel[b.chore]}</span>
                          <span className="lbl-tiny">{tinyLabel[b.chore]}</span>
                          <span className="cal-chore-h">{b.end - b.start}h</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <figcaption>
              A composite week, put together from jobs clients have brought us.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
