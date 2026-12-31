"use client";

import { useEffect, useRef, useState } from "react";
import Aside from "@/components/Aside";
import { LINKS } from "@/lib/links";
import Wheel from "@/components/Wheel";
import { HOURS_PER_WEEK, HOURS_PER_YEAR, LIMITS, WEEKS_PER_YEAR, setStory, totals, useStory } from "@/lib/story";
import { useSeen, useTween } from "@/lib/useTween";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DAY_HOURS = HOURS_PER_WEEK / DAYS.length; // 7.5
const CELLS = Math.ceil(DAY_HOURS); // 8, the last one half an hour
const SCAN_MS = 1800;

const whole = (n: number) => new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(n);
const oneDp = (n: number) =>
  new Intl.NumberFormat("en-GB", { maximumFractionDigits: n < 10 ? 1 : 0 }).format(n);

/** Shrinks a figure that has outgrown its card. */
const fit = (text: string, room: number) => (text.length > 9 ? { fontSize: `${(2.3 * room) / text.length}rem` } : undefined);

/** A number blank in the sentence. Free to type in; settles inside its limits on blur. */
function Blank({ name, label, value, prefix }: { name: keyof typeof LIMITS; label: string; value: number; prefix?: string }) {
  const { min, max } = LIMITS[name];
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? String(value);
  // One press moves it by one. Hold, and it runs: slowly at first, then faster the further it has to go.
  const now = useRef(value);
  now.current = value;
  const timer = useRef(0);
  const nudge = (by: number) => {
    setDraft(null);
    now.current = Math.min(max, Math.max(min, now.current + by));
    setStory({ [name]: now.current });
  };
  const stop = () => window.clearTimeout(timer.current);
  const hold = (way: 1 | -1) => {
    stop();
    nudge(way);
    const from = performance.now();
    const run = () => {
      const long = performance.now() - from;
      nudge(way * (long < 1300 ? 1 : Math.max(1, Math.round(now.current * (long < 3000 ? 0.02 : 0.04)))));
      timer.current = window.setTimeout(run, Math.max(45, 130 - long / 22));
    };
    timer.current = window.setTimeout(run, 380);
  };
  useEffect(() => stop, []);
  const press = (way: 1 | -1) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button === 0) hold(way);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) nudge(way); // from a keyboard or a screen reader
    },
  });
  return (
    <span className="blank-num">
      <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} {...press(-1)}>
        &minus;
      </button>
      {prefix && <span aria-hidden="true">{prefix}</span>}
      <input
        type="number"
        aria-label={label}
        inputMode="numeric"
        min={min}
        max={max}
        value={text}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value !== "" && Number.isFinite(n) && n >= min) setStory({ [name]: Math.min(max, Math.round(n)) });
        }}
        onFocus={(e) => e.target.select()}
        onBlur={() => setDraft(null)}
        style={{ width: `${Math.max(1.3, text.length * 0.62 + 0.55)}em` }}
      />
      <button type="button" aria-label={`More: ${label}`} disabled={value >= max} {...press(1)}>
        +
      </button>
    </span>
  );
}

/** Which part of the week the repeat hours swallow, counted back from Friday at five. */
function weekLost(h: number) {
  if (h > HOURS_PER_WEEK) return "the whole week, and then some,";
  if (h >= HOURS_PER_WEEK - 0.5) return "the whole week";
  const d = h / DAY_HOURS;
  if (d < 0.45) return "Friday afternoon";
  if (d < 0.95) return "most of Friday";
  if (d < 1.1) return "all of Friday";
  if (d < 1.6) return "Friday and Thursday afternoon";
  if (d < 2.1) return "Thursday and Friday";
  return `${DAYS[Math.max(0, 5 - Math.round(d))]} to Friday`;
}

/** The working week, scanned by the audit. Repeat hours are counted back from Friday at five. */
function WeekScan({ hoursEach, run }: { hoursEach: number; run: boolean }) {
  const [scanned, setScanned] = useState(false);
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => setScanned(true), SCAN_MS + 200);
    return () => window.clearTimeout(t);
  }, [run]);

  const startOfRepeat = HOURS_PER_WEEK - Math.min(HOURS_PER_WEEK, hoursEach);

  return (
    <figure className={`scan${run ? " run" : ""}${scanned ? " done" : ""}`} aria-label={`A working week: ${weekLost(hoursEach)} goes on repeat work`}>
      <div className="scan-grid" aria-hidden="true">
        {DAYS.map((d, row) => (
          <div key={d} className="scan-row" style={{ ["--row" as string]: row }}>
            <span className="scan-day">{d}</span>
            {Array.from({ length: CELLS }, (_, c) => {
              const from = row * DAY_HOURS + c;
              const len = Math.min(1, DAY_HOURS - c);
              const share = Math.max(0, Math.min(1, (from + len - startOfRepeat) / len));
              return (
                <span key={c} className={`cell${len < 1 ? " half" : ""}`} style={{ ["--c" as string]: c }}>
                  <i className="flag" style={{ transform: `scaleX(${share})` }} />
                  {share > 0.99 && c === CELLS - 1 && row === 4 && <b className="dia" />}
                </span>
              );
            })}
          </div>
        ))}
        <span className="beam" />
      </div>
      <figcaption>
        <span className="scan-key">
          <i className="key-flag" /> Repeat work
        </span>
        <span className="scan-lost">
          That&rsquo;s <strong>{weekLost(hoursEach)}</strong> gone, every week, for each of them.
        </span>
      </figcaption>
    </figure>
  );
}

function Rolling({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="rolling">
        {text.split("").map((ch, i) => (
          <Wheel key={`${text.length}-${i}`} ch={ch} />
        ))}
      </span>
    </>
  );
}

/** A statement that prints out of a slot, a line at a time, and gets stamped. */
function Statement({ run }: { run: boolean }) {
  const s = useStory();
  const { hours, cost } = totals(s);
  const [lines, setLines] = useState(0);
  const LINES = 4;

  useEffect(() => {
    if (!run) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setLines(LINES);
      return;
    }
    let n = 0;
    let t = window.setTimeout(function next() {
      n += 1;
      setLines(n);
      if (n < LINES) t = window.setTimeout(next, 460);
    }, 2300);
    return () => window.clearTimeout(t);
  }, [run]);

  const rows = [
    { what: `${whole(s.team)} ${s.team === 1 ? "person" : "people"} × ${s.hoursEach} h a week`, amt: `${whole(s.team * s.hoursEach)} h` },
    { what: `× ${WEEKS_PER_YEAR} working weeks`, amt: `${whole(hours)} h` },
    { what: `at £${whole(s.rate)} an hour`, amt: "" },
  ];

  return (
    <div className={`statement${run ? " run" : ""}`}>
      <div className="slot" aria-hidden="true" />
      <div className="paper-clip">
        <article className="paper" aria-label="What repeat work costs you a year">
          <header className="paper-head">
            <span className="paper-brand">
              AISS <i className="dia" />
            </span>
            <span>Statement</span>
          </header>
          <p className="paper-title">The same jobs, again and again</p>
          <ul className="paper-lines">
            {rows.map((r, i) => (
              <li key={i} className={lines > i ? "on" : undefined}>
                <span>{r.what}</span>
                {r.amt && (
                  <>
                    <span className="lead" aria-hidden="true" />
                    <span className="amt">
                      <Rolling text={r.amt} />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className={`paper-total${lines >= LINES ? " on" : ""}`}>
            <span>Every year</span>
            <strong style={fit(`£${whole(cost)}`, 7.5)}>
              <Rolling text={`£${whole(cost)}`} />
            </strong>
          </div>
          <div className="paper-end">
            <p className="paper-foot">Paid in hours, so it never shows up in the accounts.</p>
            <p className={`stamp${lines >= LINES ? " on" : ""}`} aria-hidden="true">
              <i className="dia" /> Already paid
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}

/** What the same hours would buy instead. Counts up once seen. */
function Instead({ run }: { run: boolean }) {
  const s = useStory();
  const { hours } = totals(s);
  const weeksOff = useTween(run ? hours / HOURS_PER_WEEK / s.team : 0, 1200, 0);
  const calls = useTween(run ? hours * 2 : 0, 1200, 0);
  const people = useTween(run ? hours / HOURS_PER_YEAR : 0, 1200, 0);

  return (
    <p className="instead">
      The same hours would buy <b className="num">{oneDp(weeksOff)}</b> {s.team === 1 ? "weeks off, every year" : "weeks off each, every year"}, or{" "}
      <b className="num">{whole(calls)}</b> calls with new clients, or <b className="num">{oneDp(people)}</b>{" "}
      {people >= 0.95 && people < 1.05 ? "full\u2011time person" : "full\u2011time people"}. Or Moby-Dick, read aloud, {whole(hours / 24)} times.
    </p>
  );
}

export default function CostOfRepeat() {
  const s = useStory();
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const [ref2, seen2] = useSeen<HTMLDivElement>(0.4);

  return (
    <section id="cost" className="cost" aria-labelledby="cost-title">
      <div className="wrap">
        <h2 id="cost-title" className="section-title">
          The bill nobody sends you
        </h2>
        <p className="calc">
          <span>My team is</span>
          <span className="calc-row" data-row="People in the team"><Blank name="team" label="People on your team" value={s.team} /></span>
          <span>{s.team === 1 ? "person" : "people"}. Each spends about</span>
          <span className="calc-row" data-row="Hours a week each on repeat work"><Blank name="hoursEach" label="Hours a week each on repeat work" value={s.hoursEach} /></span>
          <span>hours a week on the same jobs, and an hour of their time costs about</span>
          <span className="calc-row" data-row="What an hour costs"><Blank name="rate" label="Cost of an hour, in pounds" value={s.rate} prefix="£" /></span>
        </p>

        <Aside about="team" story={s} />

        <div ref={ref} className="cost-grid">
          <div>
            <WeekScan hoursEach={s.hoursEach} run={seen} />
            <Aside about="hoursEach" story={s} />
          </div>
          <div>
            <Statement run={seen} />
            <Aside about="rate" story={s} />
          </div>
        </div>

        <div ref={ref2}>
          <Instead run={seen2} />
          <p className="cost-ask">
            <a href={LINKS.call} className="button">
              Book a free 20-minute call
            </a>
            <span>We&rsquo;ll start with the biggest number on that bill.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
