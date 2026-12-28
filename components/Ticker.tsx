const BUILDS = [
  "Automations",
  "AI agents",
  "Custom software",
  "Cybersecurity",
  "Password managers",
  "Ops dashboards",
  "CRMs",
  "AI connectors",
  "Finance tools",
  "File sorting",
  "Mobile apps, from 7 days",
  "Websites, in as little as a day",
];

/** One thin line of everything we build, always moving. Pauses when pointed at. */
export default function Ticker() {
  const run = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {BUILDS.map((b) => (
        <li key={b}>
          {b}
          <i className="dia" />
        </li>
      ))}
      <li className="ticker-sum">
        All in one simple system
        <i className="dia" />
      </li>
    </ul>
  );
  return (
    <section className="ticker" aria-label="What we build">
      <p>One system. Less time, less money.</p>
      <div className="ticker-window">
        <div className="ticker-belt">
          {run(false)}
          {run(true)}
        </div>
      </div>
    </section>
  );
}
