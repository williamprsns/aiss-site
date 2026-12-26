import WorkTiles from "@/components/WorkTiles";
import { LINKS, TEAM_DEMO } from "@/lib/links";

// One core, bent to fit. The first is a real client (anonymous); the others show how it would bend.
const SHAPES = [
  { who: "An events company", tag: "Built for a client", core: ["Inbox", "Calendar", "Pipeline"], added: ["Crew rotas", "Kit tracking", "3D tent designer"] },
  { who: "A dental practice", tag: "How it would bend", core: ["Inbox", "Calendar", "Vault"], added: ["Booking assistant", "Recall reminders", "Treatment plans"] },
  { who: "A farm", tag: "How it would bend", core: ["Finances", "Calendar", "Documents"], added: ["Field records", "Livestock movements", "Grant deadlines"] },
];

export default function WorkBody() {
  return (
    <main id="main">
      <section className="wrap page-top">
        <span className="label">Work</span>
        <h1 className="section-title">Built, and still running</h1>
        <WorkTiles />
        <p className="after-list">
          <a href={TEAM_DEMO("/")} className="button">
            Open AISS Team, live
          </a>
        </p>
        <p className="fineprint">
          AISS Team is what we run our own company on. The demo uses made-up data. Clients stay anonymous, and savings are
          our estimates until each client signs them off.
        </p>
      </section>

      <section className="section wrap" style={{ paddingBottom: "clamp(4.5rem, 9vw, 7.5rem)" }}>
        <h2 className="section-title">Then made yours</h2>
        <p className="section-lede">No two businesses work the same way, so we keep the core and change the rest.</p>
        <ul className="shapes">
          {SHAPES.map((x, i) => (
            <li key={x.who} style={{ ["--i" as string]: i }}>
              <p className="shape-tag">{x.tag}</p>
              <h3>{x.who}</h3>
              <p className="shape-label">The core</p>
              <ul className="shape-chips">
                {x.core.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className="shape-label">Built around it</p>
              <ul className="shape-chips shape-new">
                {x.added.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="after-list">
          <a href={LINKS.contact} className="ghost">
            Tell us what you&rsquo;d change
          </a>
        </p>
      </section>
    </main>
  );
}
