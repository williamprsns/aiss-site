import CostOfRepeat from "@/components/CostOfRepeat";
import HeroReel from "@/components/HeroReel";
import LetterForm from "@/components/LetterForm";
import LiveLedger from "@/components/LiveLedger";
import { Cup, Dusk } from "@/components/Scenes";
import Ticker from "@/components/Ticker";
import Projects from "@/components/Projects";
import Trades from "@/components/Trades";
import { LINKS, SANDBOX, TEAM_DEMO } from "@/lib/links";

// Each opens the real AISS Team on made-up data, straight on that page.
const DEMOS = [
  { name: "Every inbox, one place", line: "Gmail and Outlook together, filed to the right client.", href: TEAM_DEMO("/emails") },
  { name: "Logins vault", line: "Passwords and keys, with who can see what.", href: TEAM_DEMO("/vault") },
  { name: "Finances", line: "Invoices, paid and owed, ready for Xero.", href: TEAM_DEMO("/finances") },
  { name: "Sales pipeline", line: "Every deal from first call to retainer.", href: TEAM_DEMO("/pipeline") },
];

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
        <p className="section-lede">The real tools, on made-up data. You get your own copy, wiped after two hours.</p>
        <ul className="demos">
          {DEMOS.map((t) => (
            <li key={t.name}>
              <a href={t.href}>
                <strong>{t.name}</strong>
                <i className="dia" />
                <span>{t.line}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="after-list">
          <a href={SANDBOX} className="ghost">
            See every demo
          </a>
        </p>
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

      <section className="contact">
        <div className="wrap">
          <span className="label">06, your turn</span>
          <h2 className="section-title">You ask</h2>
          <LetterForm />
        </div>
      </section>
    </main>
  );
}
