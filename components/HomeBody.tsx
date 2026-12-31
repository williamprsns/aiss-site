import Built from "@/components/Built";
import Crew from "@/components/Crew";
import CostOfRepeat from "@/components/CostOfRepeat";
import Film from "@/components/Film";
import HowItGoes from "@/components/HowItGoes";
import AskDesk from "@/components/AskDesk";
import SameTools from "@/components/SameTools";
import Ticker from "@/components/Ticker";
import OwnSystem from "@/components/OwnSystem";
import Projects from "@/components/Projects";
import Industries from "@/components/Industries";
import Rented from "@/components/Rented";
import { SANDBOX, TEAM_DEMO } from "@/lib/links";

export default function HomeBody() {
  return (
    <main id="main">
      {/* The savings figure (LiveLedger) comes back here once there are more clients and their figures are confirmed (Elizabeth and William, Dec 2026). */}
      <Film />

      <Ticker />

      <CostOfRepeat />

      <section className="section wrap">
        <Rented />
      </section>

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
        <h2 className="section-title">We run on it too</h2>
        <p className="section-lede">This is our own company, on our own system. Yours won’t look like it, because yours will be built around you. Open it and break something: you get a private copy, wiped after two hours.</p>
        <p className="after-list">
          <a href={TEAM_DEMO("/")} className="button">
            Open it and look around
          </a>
          <a href={SANDBOX} className="ghost">
            See the sandbox
          </a>
        </p>
        <OwnSystem />
      </section>

      <section className="section wrap on-street">
        <h2 className="section-title">What would yours do?</h2>
        <Industries />
      </section>

      <section className="section wrap">
        <HowItGoes />
      </section>

      <section className="contact" id="contact">
        <div className="wrap">
          <h2 className="section-title">You ask</h2>
          <AskDesk />
        </div>
      </section>
    </main>
  );
}
