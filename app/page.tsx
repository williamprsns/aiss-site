import HeroReel from "@/components/HeroReel";
import LiveLedger from "@/components/LiveLedger";
import EnquiryForm from "@/components/EnquiryForm";
import CostOfRepeat from "@/components/CostOfRepeat";
import { FooterMark, HeaderMark } from "@/components/Wordmark";

// The sandbox and AISS Team run on their Replit and studio addresses until aiss.studio is connected.
const SANDBOX = "https://aiss-sandbox.replit.app";
const TEAM_DEMO = (page: string) => `https://studio.williamparsons.me/demo?to=${encodeURIComponent(page)}`;

// Each tile opens the real AISS Team on made-up data, straight on that page.
const TILES = [
  { art: "vault", name: "Logins vault", line: "Passwords and keys, with who can see what.", tone: "vault", href: TEAM_DEMO("/vault") },
  { art: "invoices", name: "Finances", line: "Invoices, paid and owed, ready for Xero.", tone: "paper", href: TEAM_DEMO("/finances") },
  { art: "inbox", name: "Every inbox, one place", line: "Gmail and Outlook together, filed to the right client.", tone: "night", href: TEAM_DEMO("/emails") },
  { art: "ops", name: "Sales pipeline", line: "Every deal from first call to retainer.", tone: "mint", href: TEAM_DEMO("/pipeline") },
];

// One core, bent to fit. The first is a real client (anonymous); the others show how it would bend.
const SHAPES = [
  { who: "An events company", tag: "Built for a client", core: ["Inbox", "Calendar", "Pipeline"], added: ["Crew rotas", "Kit tracking", "3D tent designer"] },
  { who: "A dental practice", tag: "How it would bend", core: ["Inbox", "Calendar", "Vault"], added: ["Booking assistant", "Recall reminders", "Treatment plans"] },
  { who: "A farm", tag: "How it would bend", core: ["Finances", "Calendar", "Documents"], added: ["Field records", "Livestock movements", "Grant deadlines"] },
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
          <HeaderMark />
          <nav aria-label="Main">
            <a href="#cost">What it costs</a>
            <a href="#sandboxes">Sandbox</a>
            <a href="#work">Work</a>
            <a href="#contact" className="nav-cta">
              Ask us
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-photo" aria-hidden="true" />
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
                <a href="#cost" className="button button-green">
                  See what it&rsquo;s costing you
                </a>
                <a href={`${SANDBOX}/`} className="ghost ghost-light">
                  Try a live demo
                </a>
              </div>
            </div>
            <HeroReel />
          </div>
          <div className="wrap">
            <LiveLedger />
          </div>
        </section>

        <CostOfRepeat />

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
          <div className="section-head sandbox-head">
            <div>
              <h2 className="section-title mark">Try it before you ask.</h2>
              <a href={`${SANDBOX}/`} className="ghost">
                All sandboxes
              </a>
            </div>
            <figure className="trying" aria-hidden="true">
              <span className="trying-photo" />
              <span className="trying-tag">
                <i className="dia" /> Live demos, ready to try
              </span>
            </figure>
          </div>
          <ul className="tiles">
            {TILES.map((t) => (
              <li key={t.name} className={`tile tile-${t.tone}`}>
                <a href={t.href}>
                  <span className={`tile-art art-${t.art}`} aria-hidden="true" />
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

        <section id="yours" className="section wrap" aria-labelledby="yours-title">
          <h2 id="yours-title" className="section-title mark">
            Already built. Then made yours.
          </h2>
          <p className="yours-lede">
            Everything in the sandbox runs today. You can use it as it is, but no two businesses work the same way, so we
            keep the core and change the rest around how you work.
          </p>
          <ul className="shapes">
            {SHAPES.map((x, i) => (
              <li key={x.who} style={{ ["--i" as string]: i }}>
                <p className="shape-tag">{x.tag}</p>
                <h3>{x.who}</h3>
                <p className="shape-label">The core</p>
                <ul className="shape-chips">
                  {x.core.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <p className="shape-label">Built around it</p>
                <ul className="shape-chips shape-new">
                  {x.added.map((c) => (
                    <li key={c}>
                      <i className="dia" /> {c}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="yours-cta">
            <a href={SANDBOX} className="button">
              Try the core
            </a>
            <a href="#contact" className="ghost">
              Tell us what you&rsquo;d change
            </a>
          </p>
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

        <section id="contact" className="contact">
          <div className="wrap">
            <h2 className="contact-title">What should we take off you?</h2>
            <EnquiryForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-row">
          <FooterMark />
          <p>AISS. You ask, it&rsquo;s done.</p>
          <p className="credit">
            Photos: Andrew Lvov, Mike Hindle and Jud Mackrill on{" "}
            <a href="https://unsplash.com" rel="noopener">
              Unsplash
            </a>
          </p>
          <a href={`${SANDBOX}/`}>Sandbox</a>
        </div>
      </footer>
    </>
  );
}
