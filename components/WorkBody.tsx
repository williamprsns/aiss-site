import Built from "@/components/Built";
import Projects from "@/components/Projects";
import Street from "@/components/Street";
import { LINKS, TEAM_DEMO } from "@/lib/links";

export default function WorkBody() {
  return (
    <main id="main">
      <section className="wrap page-top work-top">
        <h1 className="section-title">Built, and still running</h1>
        <Built />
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

      <section className="on-the-street">
        <Street />
        <p className="wrap no-limit">
          No presets, so no ceiling: what we can build is <em>unlimited</em>. If you can describe it, we can build it.
        </p>
        <p className="wrap after-list">
          <a href={LINKS.contact} className="ghost">
            Tell us what you&rsquo;d change
          </a>
        </p>
      </section>
    </main>
  );
}
