import Built from "@/components/Built";
import Crew from "@/components/Crew";
import CostOfRepeat from "@/components/CostOfRepeat";
import Film from "@/components/Film";
import HowItGoes from "@/components/HowItGoes";
import AskDesk from "@/components/AskDesk";
import Ticker from "@/components/Ticker";
import OwnSystem from "@/components/OwnSystem";
import Projects from "@/components/Projects";
import Claim from "@/components/Claim";
import Street from "@/components/Street";
import { SANDBOX, TEAM_DEMO } from "@/lib/links";

export default function HomeBody() {
  return (
    <main id="main">
      {/* The savings figure (LiveLedger) comes back here once there are more clients and their figures are confirmed (Elizabeth and William, Dec 2026). */}
      <Film />

      <Ticker />

      <Claim />

      <CostOfRepeat />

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
        <p className="section-lede">One system instead of a subscription for every job. This one is ours, and yours would be built around you.</p>
        <p className="after-list">
          <a href={TEAM_DEMO("/")} className="button">
            Open our demo
          </a>
          <a href={SANDBOX} className="ghost">
            See the sandbox
          </a>
        </p>
        <OwnSystem />
      </section>

      <section className="on-the-street">
        <Street />
        <p className="wrap no-limit">
          No presets, so no ceiling: what we can build is <em>unlimited</em>. If you can describe it, we can build it.
        </p>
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
