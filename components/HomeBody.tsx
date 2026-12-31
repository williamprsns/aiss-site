import Built from "@/components/Built";
import Crew from "@/components/Crew";
import CostOfRepeat from "@/components/CostOfRepeat";
import Film from "@/components/Film";
import HowItGoes from "@/components/HowItGoes";
import LetterForm from "@/components/LetterForm";
import SameTools from "@/components/SameTools";
import Ticker from "@/components/Ticker";
import Playground from "@/components/Playground";
import Projects from "@/components/Projects";
import Trades from "@/components/Trades";
import { SANDBOX, TEAM_DEMO } from "@/lib/links";

export default function HomeBody() {
  return (
    <main id="main">
      {/* The savings figure (LiveLedger) comes back here once there are more clients and their figures are confirmed (Elizabeth and William, Dec 2026). */}
      <Film />

      <Ticker />

      <CostOfRepeat />

      <SameTools />

      <section className="section wrap on-mars">
        <h2 className="section-title">Built, and still running</h2>
        <Built />
        <Projects />
        <p className="fineprint">Clients stay anonymous. Savings are our estimates until each client signs them off.</p>
      </section>

      <section className="section wrap">
        <Crew />
      </section>

      <section className="section wrap">
        <h2 className="section-title">Go on, break something</h2>
        <p className="section-lede">This is the system we run our own company on. You get your own copy, wiped after two hours.</p>
        <p className="after-list">
          <a href={TEAM_DEMO("/")} className="button">
            Open the real one
          </a>
          <a href={SANDBOX} className="ghost">
            See the sandbox
          </a>
        </p>
        <Playground />
      </section>

      <section className="section wrap on-street">
        <h2 className="section-title">Then made yours</h2>
        <p className="section-lede">Inbox, calendar, pipeline, finances: we keep the core and bend the rest around you.</p>
        <Trades />
      </section>

      <section className="section wrap">
        <HowItGoes />
      </section>

      <section className="contact" id="contact">
        <div className="wrap">
          <h2 className="section-title">You ask</h2>
          <LetterForm />
        </div>
      </section>
    </main>
  );
}
