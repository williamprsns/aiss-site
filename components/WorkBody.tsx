import Built from "@/components/Built";
import Projects from "@/components/Projects";
import Trades from "@/components/Trades";
import { LINKS, TEAM_DEMO } from "@/lib/links";

export default function WorkBody() {
  return (
    <main id="main">
      <section className="wrap page-top work-top">
        <span className="label">Work</span>
        <h1 className="section-title">Built, and still running</h1>
        <Built open />
        <Projects />
        <div className="work-launch">
        <p className="after-list">
          <a href={TEAM_DEMO("/")} className="button">
            Open AISS Team, live
          </a>
        </p>
        <p className="fineprint">
          AISS Team is what we run our own company on. The demo uses made-up data. Clients stay anonymous, and savings are
          our estimates until each client signs them off.
        </p>
        </div>
      </section>

      <section className="section wrap on-street last">
        <h2 className="section-title">Then made yours</h2>
        <p className="section-lede">Inbox, calendar, pipeline, finances: we keep the core and bend the rest around you.</p>
        <Trades />
        <p className="after-list">
          <a href={LINKS.contact} className="ghost">
            Tell us what you&rsquo;d change
          </a>
        </p>
      </section>
    </main>
  );
}
