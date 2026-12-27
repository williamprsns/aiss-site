"use client";

import { useSeen } from "@/lib/useTween";

const W = 760, H = 250, N = 46, LEFT = 8, RIGHT = 58;

// A made-up contract. The same figures every time, so the page never disagrees with itself.
const BARS = (() => {
  let seed = 11, last = 96;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: N }, (_, i) => {
    const open = last;
    const close = open + (r() - 0.46) * 5 + Math.sin(i / 5.5) * 1.5;
    last = close;
    return { open, close, high: Math.max(open, close) + r() * 2.2, low: Math.min(open, close) - r() * 2.2, vol: 0.25 + r() * 0.75 };
  });
})();
const TOP = Math.max(...BARS.map((b) => b.high)), LOW = Math.min(...BARS.map((b) => b.low));
const y = (p: number) => 14 + ((TOP - p) / (TOP - LOW)) * 176;
const step = (W - LEFT - RIGHT) / N;
const x = (i: number) => LEFT + (i + 0.5) * step;
const mean = BARS.map((_, i) => {
  const s = BARS.slice(Math.max(0, i - 8), i + 1);
  return s.reduce((t, b) => t + b.close, 0) / s.length;
});
const GRID = [0.3, 0.52, 0.74, 0.96].map((f) => TOP - f * (TOP - LOW));
const END = BARS[N - 1].close;

/** An exchange that only had prices, then the same prices as a chart. Plays once. */
export default function Candles() {
  const [ref, seen] = useSeen<HTMLLIElement>(0.45);
  return (
    <li ref={ref} className={`trade candles${seen ? " seen" : ""}`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A column of prices turning into a candlestick chart with volume and a moving average. Made-up figures.">
        <g className="c-grid">
          {GRID.map((p) => (
            <g key={p}>
              <path d={`M${LEFT} ${y(p)}H${W - RIGHT}`} />
              <text x={W - RIGHT + 9} y={y(p) + 4}>{p.toFixed(1)}</text>
            </g>
          ))}
        </g>
        <g className="c-prices" aria-hidden="true">
          {BARS.slice(0, 40).map((b, i) => (
            <text key={i} x={LEFT + 20 + (i % 8) * 86} y={34 + Math.floor(i / 8) * 38}>{b.close.toFixed(2)}</text>
          ))}
        </g>
        <g className="c-bars">
          {BARS.map((b, i) => {
            const up = b.close >= b.open;
            return (
              <g key={i} className={up ? "up" : "down"}>
                <path d={`M${x(i)} ${y(b.high)}V${y(b.low)}`} />
                <rect x={x(i) - step * 0.31} width={step * 0.62} y={y(Math.max(b.open, b.close))} height={Math.max(1.5, Math.abs(y(b.open) - y(b.close)))} rx="1" />
                <rect className="c-vol" x={x(i) - step * 0.31} width={step * 0.62} y={H - 8 - b.vol * 34} height={b.vol * 34} />
              </g>
            );
          })}
          <polyline points={mean.map((m, i) => `${x(i).toFixed(1)},${y(m).toFixed(1)}`).join(" ")} className="c-mean" />
        </g>
        <text className="c-note" x={LEFT + 4} y="24">made-up prices</text>
        <g className="c-last">
          <path d={`M${LEFT} ${y(END)}H${W - RIGHT}`} />
          <rect x={W - RIGHT + 2} y={y(END) - 10} width="54" height="20" rx="4" />
          <text x={W - RIGHT + 9} y={y(END) + 4}>{END.toFixed(1)}</text>
        </g>
      </svg>
      <div>
        <p className="trade-tag">Built by our founder, for an exchange</p>
        <h3>A trading floor</h3>
        <p>It had futures and options as columns of prices. Now they&rsquo;re candlestick charts.</p>
      </div>
    </li>
  );
}
