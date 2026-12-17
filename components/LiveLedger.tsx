"use client";

import { useEffect, useRef, useState } from "react";
import figures from "@/data/figures.json";

const SECONDS_PER_YEAR = 365.25 * 24 * 60 * 60;
const perSecond = figures.savedPerYearGbp / SECONDS_PER_YEAR;
const asOf = Date.parse(figures.asOf);

function savedNow(at: number) {
  const elapsed = Math.max(0, (at - asOf) / 1000);
  return figures.savedSoFarGbp + elapsed * perSecond;
}

const money = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** One digit slot. When its value changes it rolls up, like a meter wheel. */
function Wheel({ ch }: { ch: string }) {
  const prev = useRef(ch);
  const [roll, setRoll] = useState<{ from: string; key: number } | null>(null);

  useEffect(() => {
    if (prev.current !== ch) {
      setRoll({ from: prev.current, key: Date.now() });
      prev.current = ch;
    }
  }, [ch]);

  if (!/\d/.test(ch)) return <span className="wheel-sep">{ch}</span>;

  return (
    <span className="wheel" aria-hidden="true">
      {roll ? (
        <span key={roll.key} className="wheel-track rolling">
          <span>{roll.from}</span>
          <span>{ch}</span>
        </span>
      ) : (
        <span className="wheel-track">
          <span>{ch}</span>
        </span>
      )}
    </span>
  );
}

export default function LiveLedger() {
  // Render the as-of figure on the server so the static page is right before JS runs.
  const [now, setNow] = useState<number>(asOf);
  const [arrived, setArrived] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    setArrived(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const value = savedNow(now);
  const text = money.format(value);
  const pennySeconds = Math.round(0.01 / perSecond);
  const sinceArrival = arrived ? Math.max(0, ((now - arrived) / 1000) * perSecond) : 0;

  return (
    <section className="ledger" aria-labelledby="ledger-title">
      <div className="ledger-main">
        <h2 id="ledger-title" className="ledger-label">
          Saved for our clients so far
        </h2>
        <p className="ledger-figure" aria-live="off">
          <span className="sr-only">£{money.format(value)}</span>
          <span className="ledger-currency" aria-hidden="true">£</span>
          {text.split("").map((ch, i) => (
            <Wheel key={i} ch={ch} />
          ))}
        </p>
        <p className="ledger-note">
          It runs at the yearly rate, so another penny lands every {pennySeconds} seconds.
          Since you opened this page:{" "}
          <span className="since">{(sinceArrival * 100).toFixed(1)}p</span>.
        </p>
      </div>

      <dl className="ledger-side">
        <div>
          <dt>Saved per year</dt>
          <dd>£{whole.format(figures.savedPerYearGbp)}</dd>
        </div>
        <div>
          <dt>Staff hours given back per year</dt>
          <dd>{whole.format(figures.hoursPerYear)}</dd>
        </div>
      </dl>
    </section>
  );
}
