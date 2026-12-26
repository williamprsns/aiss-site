"use client";

import { useEffect, useState } from "react";
import figures from "@/data/figures.json";
import CountUp from "@/components/CountUp";
import Wheel from "@/components/Wheel";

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

export default function LiveLedger() {
  // Render the as-of figure on the server so the static page is right before JS runs.
  const [now, setNow] = useState<number>(asOf);
  const [climb, setClimb] = useState(1); // 0 to 1, the opening count
  const [arrived, setArrived] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    setArrived(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, t - t0) / 1100);
      setClimb(1 - Math.pow(1 - p, 4));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setClimb(1);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const value = savedNow(now);
  const text = money.format(value * climb);
  const pennySeconds = Math.round(0.01 / perSecond);
  const sinceArrival = arrived ? Math.max(0, ((now - arrived) / 1000) * perSecond) : 0;

  return (
    <section className="ledger" aria-labelledby="ledger-title">
      <div className="ledger-main">
        <h2 id="ledger-title" className="ledger-label">
          Saved and projected for our clients so far
        </h2>
        <p className="ledger-figure" aria-live="off">
          <span className="sr-only">£{money.format(value)}</span>
          <span className="ledger-currency" aria-hidden="true">£</span>
          {climb < 1 ? (
            <span aria-hidden="true">{text}</span>
          ) : (
            text.split("").map((ch, i) => <Wheel key={i} ch={ch} />)
          )}
        </p>
        <p className="ledger-note">
          Another penny every {pennySeconds} seconds. Since you arrived:{" "}
          <span className="since">{(sinceArrival * 100).toFixed(1)}p</span>. £
          {whole.format(figures.confirmedPerYearGbp)} a year of it is confirmed by clients; the rest is our estimate
          until they sign it off.
        </p>
      </div>

      <dl className="ledger-side">
        <div>
          <dt>Saved per year</dt>
          <dd>
            <CountUp value={Math.round(figures.savedPerYearGbp)} prefix="£" />
          </dd>
        </div>
        <div>
          <dt>Staff hours back per year</dt>
          <dd>
            <CountUp value={figures.hoursPerYear} />
          </dd>
        </div>
      </dl>
    </section>
  );
}
