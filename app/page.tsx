import HeroReel from "@/components/HeroReel";
import LiveLedger from "@/components/LiveLedger";
import EnquiryForm from "@/components/EnquiryForm";
import ScrollProgress from "@/components/ScrollProgress";
import YearInHours from "@/components/YearInHours";
import Damage from "@/components/Damage";
import InThatTime from "@/components/InThatTime";
import GoalChooser from "@/components/GoalChooser";

const SANDBOX = "https://sandbox.aiss.studio";

const TILES = [
  { slug: "vault", name: "Vault", line: "Passwords and keys, with who can see what.", tone: "vault" },
  { slug: "invoices", name: "Invoice chaser", line: "Overdue invoices, chased by itself.", tone: "paper" },
  { slug: "inbox", name: "Inbox to actions", line: "Replied, filed, turned into tasks.", tone: "night" },
  { slug: "ops", name: "Ops desk", line: "Orders, stock and crews, live.", tone: "mint" },
];

const BUILT = [
  { figure: "1,100", unit: "staff hours a year", what: "One app for an events company's sales and operations" },
  { figure: "£19,680", unit: "a year in fees", what: "Two outside agencies, brought in-house" },
  { figure: "45", unit: "hours back each December", what: "Live pricing on a Christmas tree shop's website" },
];

const STAGES = [
  { name: "Audit", line: "We time the jobs that repeat and price each one." },
  { name: "Build", line: "We build what takes them over." },
  { name: "Partnership", line: "You message us. It gets done." },
];

const PEOPLE = [
  { name: "William Parsons", role: "Founder and Managing Director", initials: "WP" },
  { name: "Martin Dunphy", role: "Chairman", initials: "MD" },
  { name: "Elizabeth Gorringe", role: "Operations Director", initials: "EG" },
];

export default function Home() {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>

      <header className="site-header">
        <div className="wrap header-row">
          <a href="/" aria-label="AISS home" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/wordmark-white.svg" alt="AISS" width={104} height={54} />
          </a>
          <nav aria-label="Main">
            <a href="#year">Your year</a>
            <a href="#sandboxes">Sandbox</a>
            <a href="#work">Work</a>
            <a href="#contact" className="nav-cta">
              Ask us
            </a>
          </nav>
        </div>
        <ScrollProgress />
      </header>

      <main id="main">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">
                You ask.
                <br />
                <span className="hero-done">
                  It&rsquo;s done<i className="dia" />
                </span>
              </h1>
              <p className="hero-lede">AI and automation, built around how your business already works.</p>
              <div className="hero-cta">
                <a href="#year" className="button button-green">
                  See what it&rsquo;s costing you
                </a>
                <a href={`${SANDBOX}/`} className="ghost ghost-light">
                  Try a live demo
                </a>
              </div>
            </div>
            <HeroReel />
          </div>
        </section>

        <YearInHours />
        <Damage />
        <InThatTime />

        <section id="turn" className="story story-turn" aria-labelledby="turn-title">
          <div className="wrap story-narrow center">
            <span className="turn-icon" aria-hidden="true">
              <i className="dia" />
            </span>
            <h2 id="turn-title" className="story-title turn-title">
              It doesn&rsquo;t have to be this way.
            </h2>
            <LiveLedger />
          </div>
        </section>

        <section id="work" className="section wrap">
          <h2 className="section-title mark">Built, and still running.</h2>
          <ul className="built">
            {BUILT.map((b) => (
              <li key={b.what}>
                <span className="built-num">{b.figure}</span>
                <span className="built-unit">{b.unit}</span>
                <span className="built-what">{b.what}</span>
              </li>
            ))}
          </ul>
          <p className="fineprint">Clients stay anonymous. Figures are our estimates until each client signs them off.</p>
        </section>

        <section id="sandboxes" className="section wrap">
          <div className="section-head">
            <h2 className="section-title mark">Try it before you ask.</h2>
            <a href={`${SANDBOX}/`} className="ghost">
              All sandboxes
            </a>
          </div>
          <ul className="tiles">
            {TILES.map((t) => (
              <li key={t.slug} className={`tile tile-${t.tone}`}>
                <a href={`${SANDBOX}/${t.slug}/`}>
                  <span className={`tile-art art-${t.slug}`} aria-hidden="true" />
                  <span className="tile-name">{t.name}</span>
                  <span className="tile-line">{t.line}</span>
                  <span className="tile-go">
                    Live demo <i className="dia" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="how">
          <div className="wrap">
            <h2 className="section-title">How it works</h2>
            <ol className="track">
              {STAGES.map((s, i) => (
                <li key={s.name}>
                  <span className="station" aria-hidden="true">
                    <i className="dia" />
                  </span>
                  <span className="track-n">{i + 1}</span>
                  <h3>{s.name}</h3>
                  <p>{s.line}</p>
                </li>
              ))}
            </ol>
            <p className="track-secure">
              <i className="dia" /> Security runs underneath all of it, checked by a specialist.
            </p>
          </div>
        </section>

        <section className="section wrap people-wrap">
          <h2 className="section-title mark">Who you&rsquo;ll deal with</h2>
          <ul className="people">
            {PEOPLE.map((p) => (
              <li key={p.name}>
                <div className="portrait" aria-hidden="true">
                  {p.initials}
                </div>
                <p className="person-name">{p.name}</p>
                <p className="person-role">{p.role}</p>
              </li>
            ))}
          </ul>
        </section>

        <GoalChooser />

        <section id="contact" className="contact">
          <div className="wrap">
            <h2 className="contact-title">What should we take off you?</h2>
            <EnquiryForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark.svg" alt="AISS" width={64} height={33} />
          <p>AISS. You ask, it&rsquo;s done.</p>
          <a href={`${SANDBOX}/`}>Sandbox</a>
        </div>
      </footer>
    </>
  );
}
