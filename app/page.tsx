import LiveLedger from "@/components/LiveLedger";
import WeekGrid from "@/components/WeekGrid";

const EMAIL = "studio@williamparsons.me";

const BUILT = [
  {
    what: "One app for an events company's sales and operations team",
    detail:
      "Enquiries, quotes, purchase approvals, and reports used to live in several tools and a great many spreadsheets. Now they arrive in one place, mostly by themselves.",
    figure: "1,100",
    unit: "staff hours a year",
  },
  {
    what: "Two outside agencies, replaced by work the client now runs in-house",
    detail:
      "Website upkeep, security, ads, and search had been paid for on retainer. We built what they needed to do it themselves.",
    figure: "£19,680",
    unit: "a year in fees",
  },
  {
    what: "Live pricing on a Christmas tree shop's website",
    detail:
      "Customers see their price straight away, so nobody spends December writing quotes by hand.",
    figure: "45",
    unit: "hours back each season",
  },
];

const STAGES = [
  {
    name: "Audit",
    text: "We sit with your team, time the jobs that repeat, and put a price on each one. You see what's worth fixing before you spend anything.",
  },
  {
    name: "Build",
    text: "We build the tools, automations, and AI agents that take those jobs over, around the software you already use.",
  },
  {
    name: "Partnership",
    text: "After launch you just tell us what you need, on a call or a WhatsApp message, and it gets done. No tickets, no queue.",
  },
  {
    name: "Security, throughout",
    text: "Passwords, access, and backups are looked after from the first day, with checks by a security specialist.",
  },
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
            <img src="/brand/wordmark.svg" alt="AISS" width={104} height={54} />
          </a>
          <nav aria-label="Main">
            <a href="#week">What we take off you</a>
            <a href="#work">Work</a>
            <a href="#how">How it works</a>
            <a href={`mailto:${EMAIL}`} className="nav-cta">
              Get in touch
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero wrap">
          <div className="hero-top">
          <h1 className="hero-title">
            You ask.
            <br />
            It&rsquo;s done.
          </h1>
          <p className="hero-lede">
            AISS is a small studio that builds AI tools and automations for
            businesses anywhere in the world. We find the work your team repeats
            every week, and we make it stop needing them.
          </p>
          </div>
          <LiveLedger />
          <p className="fineprint">
            Every pound is counted per client: hours saved at the staff member&rsquo;s
            wage, plus software and agency fees they no longer pay. Most figures
            are our measured estimates until each client signs them off, and the
            total keeps running at the yearly rate.
          </p>
        </section>

        <div id="week">
          <WeekGrid />
        </div>

        <section id="work" className="wrap section">
          <h2 className="section-title">Things we&rsquo;ve built</h2>
          <p className="section-lede">
            Our clients keep their names to themselves, and so do we. The numbers
            are theirs.
          </p>
          <ul className="built">
            {BUILT.map((b) => (
              <li key={b.what}>
                <div className="built-figure">
                  <span className="built-num">{b.figure}</span>
                  <span className="built-unit">{b.unit}</span>
                </div>
                <div>
                  <h3>{b.what}</h3>
                  <p>{b.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="section how">
          <div className="wrap">
            <h2 className="section-title">How it works</h2>
            <p className="section-lede">
              Not a consultancy with a slide deck, and not a course that leaves
              you to do it yourself. You come to us with the work you&rsquo;re
              fed up with; we take it away.
            </p>
            <ol className="stages">
              {STAGES.map((s, i) => (
                <li key={s.name} className={i === STAGES.length - 1 ? "is-throughout" : undefined}>
                  <span className="stage-n" aria-hidden="true">
                    {i < STAGES.length - 1 ? i + 1 : "◆"}
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="wrap section">
          <h2 className="section-title">Who you&rsquo;ll deal with</h2>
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

        <section className="contact">
          <div className="wrap">
            <h2 className="contact-title">What&rsquo;s the job you&rsquo;d most like to stop doing?</h2>
            <p className="contact-lede">
              Tell us in a sentence. We&rsquo;ll reply with what it costs you now,
              and what it would take to make it go away.
            </p>
            <a className="button" href={`mailto:${EMAIL}?subject=The%20job%20I%27d%20like%20to%20stop%20doing`}>
              Email {EMAIL}
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark.svg" alt="AISS" width={64} height={33} />
          <p>AISS. Built and run by the people above.</p>
        </div>
      </footer>
    </>
  );
}
