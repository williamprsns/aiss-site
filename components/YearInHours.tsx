"use client";

import { useState } from "react";
import { HOURS_PER_YEAR, LIMITS, WEEKS_PER_YEAR, setStory, useStory } from "@/lib/story";
import { useSeen } from "@/lib/useTween";

const COLS = 75;
const ROWS = Math.ceil(HOURS_PER_YEAR / COLS); // 23
const CELL = 10;

/** A number blank in the sentence. Free to type in; settles inside its limits on blur. */
function Blank({
  name,
  label,
  value,
  prefix,
}: {
  name: keyof typeof LIMITS;
  label: string;
  value: number;
  prefix?: string;
}) {
  const { min, max } = LIMITS[name];
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="blank blank-num">
      <span className="sr-only">{label}</span>
      {prefix && <span aria-hidden="true">{prefix}</span>}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft ?? String(value)}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value !== "" && Number.isFinite(n) && n >= min && n <= max) setStory({ [name]: Math.round(n) });
        }}
        onBlur={() => setDraft(null)}
        style={{ width: `${Math.max(1.4, String(draft ?? value).length * 0.62 + 0.6)}em` }}
      />
    </label>
  );
}

export default function YearInHours() {
  const s = useStory();
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const repeat = Math.min(HOURS_PER_YEAR, s.hoursEach * WEEKS_PER_YEAR);
  const firstRepeat = HOURS_PER_YEAR - repeat;
  const bandTop = Math.floor(firstRepeat / COLS) / ROWS;

  return (
    <section id="year" className="story story-year" aria-labelledby="year-title">
      <div className="wrap story-narrow">
        <p className="story-step">Your team, in numbers</p>
        <p className="calc">
          <span>My team is</span>
          <Blank name="team" label="People on your team" value={s.team} />
          <span>{s.team === 1 ? "person" : "people"}. Each spends about</span>
          <Blank name="hoursEach" label="Hours a week each on repeat work" value={s.hoursEach} />
          <span>hours a week on the same jobs, again and again. An hour of their time costs about</span>
          <Blank name="rate" label="Cost of an hour, in pounds" value={s.rate} prefix="£" />
          .
        </p>

        <h2 id="year-title" className="story-title">
          This is one person&rsquo;s working year, in hours
        </h2>

        <div ref={ref} className={`dots${seen ? " lit" : ""}`}>
          <svg viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`} role="img" aria-label={`${HOURS_PER_YEAR} working hours, ${repeat} of them on repeat work`}>
            {Array.from({ length: HOURS_PER_YEAR }, (_, i) => {
              const r = i >= firstRepeat;
              return (
                <circle
                  key={i}
                  cx={(i % COLS) * CELL + CELL / 2}
                  cy={Math.floor(i / COLS) * CELL + CELL / 2}
                  r={3.3}
                  className={r ? "dot dot-r" : "dot"}
                  style={r ? { transitionDelay: `${(i - firstRepeat) * 1.6}ms` } : undefined}
                />
              );
            })}
          </svg>
          <span className="pill pill-job" style={{ top: `${bandTop * 50}%` }}>
            The job you hired them for
          </span>
          {repeat > 0 && (
            <span className="pill pill-repeat" style={{ top: `${(bandTop + (1 - bandTop) / 2) * 100}%` }}>
              Repeat work
            </span>
          )}
        </div>
        <p className="dots-caption">
          <span className="rust">{repeat.toLocaleString("en-GB")} hours</span> a year on jobs a computer could do.
          Each dot is an hour.
        </p>
      </div>
    </section>
  );
}
