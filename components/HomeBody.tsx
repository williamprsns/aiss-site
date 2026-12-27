import Built from "@/components/Built";
import Crew from "@/components/Crew";
import CostOfRepeat from "@/components/CostOfRepeat";
import HeroReel from "@/components/HeroReel";
import HowItGoes from "@/components/HowItGoes";
import LetterForm from "@/components/LetterForm";
import LiveLedger from "@/components/LiveLedger";
import { Cup, Dusk } from "@/components/Scenes";
import RealThing from "@/components/RealThing";
import Ticker from "@/components/Ticker";
import Playground from "@/components/Playground";
import Projects from "@/components/Projects";
import Trades from "@/components/Trades";
import { LINKS, SANDBOX } from "@/lib/links";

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

      <section className="section wrap on-mars">
        <span className="label">02, what we&rsquo;ve built</span>
        <h2 className="section-title">Built, and still running</h2>
        <Built />
        <Projects />
        <p className="fineprint">Clients stay anonymous. Savings are our estimates until each client signs them off.</p>
      </section>

      {/* Night before dawn: the lit window, then first light behind the team. */}
      <Dusk />

      <section className="section wrap">
        <span className="label">03, the frontier</span>
        <Crew />
      </section>

      <section className="section wrap">
        <span className="label">04, the sandbox</span>
        <h2 className="section-title">Go on, break something</h2>
        <p className="section-lede">This is the system we run our own company on. You get your own copy, wiped after two hours.</p>
        <RealThing />
        <Playground />
      </section>

      <section className="section wrap on-street">
        <span className="label">05, made yours</span>
        <h2 className="section-title">Then made yours</h2>
        <p className="section-lede">Inbox, calendar, pipeline, finances: we keep the core and bend the rest around you.</p>
        <Trades />
        <p className="after-list">
          <a href={LINKS.contact} className="ghost">
            Tell us what you&rsquo;d change
          </a>
        </p>
      </section>

      <section className="section wrap">
        <span className="label">06, how it works</span>
        <h2 className="section-title">Hand over the boring bit</h2>
        <HowItGoes />
      </section>

      <section className="contact" id="contact">
        <div className="wrap">
          <span className="label">07, your turn</span>
          <h2 className="section-title">You ask</h2>
          <LetterForm />
        </div>
      </section>
    </main>
  );
}
