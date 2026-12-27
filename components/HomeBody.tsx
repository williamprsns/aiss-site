import Built from "@/components/Built";
import Crew from "@/components/Crew";
import CostOfRepeat from "@/components/CostOfRepeat";
import HeroReel from "@/components/HeroReel";
import HowItGoes from "@/components/HowItGoes";
import LetterForm from "@/components/LetterForm";
import LiveLedger from "@/components/LiveLedger";
import { Cup } from "@/components/Scenes";
import SameTools from "@/components/SameTools";
import Ticker from "@/components/Ticker";
import Playground from "@/components/Playground";
import Projects from "@/components/Projects";
import Trades from "@/components/Trades";
import { LINKS, SANDBOX, TEAM_DEMO } from "@/lib/links";

export default function HomeBody() {
  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1 className="hero-title">
              You ask.
              <br />
              <span className="hero-done">
                It&rsquo;s done
                <i className="dia" />
              </span>
            </h1>
            <p className="hero-lede">Frontier AI and automation, built around how your business already works.</p>
            <div className="hero-cta">
              <a href={LINKS.contact} className="button">
                Ask us
              </a>
              <a href={SANDBOX} className="ghost">
                Try a live demo
              </a>
            </div>
          </div>
          <div className="desk">
            <HeroReel />
            <Cup />
          </div>
        </div>
        <div className="wrap">
          <LiveLedger />
        </div>
      </section>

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
