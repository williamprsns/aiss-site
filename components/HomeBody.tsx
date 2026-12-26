import CostOfRepeat from "@/components/CostOfRepeat";
import HeroReel from "@/components/HeroReel";
import LetterForm from "@/components/LetterForm";
import LiveLedger from "@/components/LiveLedger";
import { Cup, Dusk } from "@/components/Scenes";
import RealThing from "@/components/RealThing";
import Ticker from "@/components/Ticker";
import Playground from "@/components/Playground";
import Projects from "@/components/Projects";
import Trades from "@/components/Trades";
import { LINKS, SANDBOX } from "@/lib/links";

const STAGES = [
  { name: "Audit", line: "We time the jobs that repeat and price each one." },
  { name: "Build", line: "We build what takes them over." },
  { name: "Partnership", line: "You message us. It gets done." },
];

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
            <p className="hero-lede">AI and automation, built around how your business already works.</p>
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

      <section className="section wrap">
        <span className="label">02, what we&rsquo;ve built</span>
        <h2 className="section-title">Built, and still running</h2>
        <Projects />
        <p className="fineprint">Clients stay anonymous. Savings are our estimates until each client signs them off.</p>
      </section>

      <Dusk />

      <section className="section wrap">
        <span className="label">03, the sandbox</span>
        <h2 className="section-title">Go on, break something</h2>
        <p className="section-lede">This is the system we run our own company on. You get your own copy, wiped after two hours.</p>
        <RealThing />
        <Playground />
      </section>

      <section className="section wrap">
        <span className="label">04, made yours</span>
        <h2 className="section-title">Then made yours</h2>
        <p className="section-lede">Inbox, calendar, pipeline, finances: we keep the core and bend the rest around you.</p>
        <Trades />
      </section>

      <section className="section wrap">
        <span className="label">05, how it works</span>
        <h2 className="section-title">Audit, build, then just message us</h2>
        <ol className="steps">
          {STAGES.map((s) => (
            <li key={s.name}>
              <i className="dia" />
              <h3>{s.name}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </ol>
        <p className="secure">Security runs underneath all of it, checked by a specialist.</p>
      </section>

      <section className="contact" id="contact">
        <div className="wrap">
          <span className="label">06, your turn</span>
          <h2 className="section-title">You ask</h2>
          <LetterForm />
        </div>
      </section>
    </main>
  );
}
