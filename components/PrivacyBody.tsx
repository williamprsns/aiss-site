import { COMPANY, PRIVACY_DATE, PRIVACY_EMAIL } from "@/lib/links";

// Written from what our systems really do. If a form, a supplier, or a Google permission changes, change this page too.
const Mail = () => <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;

const SHORT = [
  "Write to us and we’ll use it to reply. That’s all.",
  "This website sets no cookies and runs no trackers.",
  "We never sell your details, or let anyone train AI on them.",
  "Ask us to show, fix, or delete what we hold, and we will.",
];

export default function PrivacyBody() {
  return (
    <main id="main">
      <div className="wrap page-top privacy">
        <h1 className="section-title">What we know about you</h1>
        <p className="section-lede">Less than you&rsquo;d think. Last updated {PRIVACY_DATE}.</p>

        <div className="pv-short">
          <h2>The short version</h2>
          <ul>
            {SHORT.map((s) => (
              <li key={s}>
                <i className="dia" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="pv">
          <section>
            <h2>Who we are</h2>
            {COMPANY.number ? (
              <p>
                {COMPANY.name} (&ldquo;AISS&rdquo;, &ldquo;we&rdquo;) decides how the personal information described here is used, which makes us
                its &ldquo;controller&rdquo;. We&rsquo;re registered in England and Wales, company number {COMPANY.number}. Our registered office is{" "}
                {COMPANY.office}.
              </p>
            ) : (
              <p>
                AISS (&ldquo;we&rdquo;) is run by William Parsons in London, who decides how the personal information described here is used. That makes him its
                &ldquo;controller&rdquo;. {COMPANY.name} is being registered at Companies House and will take over from him once it is, and we&rsquo;ll update this page that day.
              </p>
            )}
            <p>
              For anything about your information, email <Mail />. A person reads it.
            </p>
          </section>

          <section>
            <h2>What this covers</h2>
            <p>
              This website, our sandbox, the enquiries we get, the people we work with, and AISS Team, the platform we and our clients use. When we handle
              information inside a client&rsquo;s own system, that client is in charge of it and their privacy policy applies. We only do what they tell us to.
            </p>
          </section>

          <section>
            <h2>What we collect, and why</h2>
            <ol>
              <li>
                <strong>When you write to us:</strong> your name, company, email address, and what you ask for. We use it to reply and, if you&rsquo;d like, to quote.
                If you book a call, we also keep the time you chose, your time zone, and a scrambled form of your internet address that stops spam.
                Our legal reason is legitimate interests: you asked us something, and we&rsquo;d like to answer.
              </li>
              <li>
                <strong>When you become a client:</strong> contact details, contracts, messages, meeting notes, invoices, and business bank details. We use them to do the work,
                look after it, and get paid. Our legal reasons are our contract with you, legitimate interests, and the law, which makes us keep accounts.
              </li>
              <li>
                <strong>When we talk:</strong> we may record a call or meeting with a client so our tools can write accurate notes. We&rsquo;ll tell you
                before we do. Say no and we won&rsquo;t. Our legal reason is legitimate interests.
              </li>
              <li>
                <strong>When you visit this website:</strong> the companies that host it see your internet address and browser type, as every website&rsquo;s
                do. It&rsquo;s used to deliver the page, keep it secure, and stop spam. Our legal reason is legitimate interests.
              </li>
              <li>
                <strong>When you try the sandbox:</strong> it runs on made-up data and your copy is wiped after two hours. Please don&rsquo;t type real passwords or
                anyone&rsquo;s real details into it.
              </li>
              <li>
                <strong>When we contact businesses:</strong> we may find a work email on a company&rsquo;s own website and write to say how we could help. Our legal reason is
                legitimate interests, or your consent where the law asks for it. Tell us to stop and we will, for good.
              </li>
            </ol>
            <p>
              You don&rsquo;t have to give us any of this, though we can&rsquo;t reply without a way to reach you. We don&rsquo;t want sensitive information, such as
              anything about your health, so please leave it out.
            </p>
          </section>

          <section>
            <h2>If you use AISS Team</h2>
            <p>We hold your name, email address, and what you and your team put into it, so that it works. Signing in uses a cookie, which it can&rsquo;t do without.</p>
            <p>
              You can choose to connect a Google or Microsoft account, such as your inbox or calendar. We then use only what that feature needs: for example, to show
              your email, file it, or send a reply you&rsquo;ve approved. You can disconnect it whenever you like, in AISS Team or in your Google or Microsoft account.
            </p>
            <p>
              Our use of information received from Google APIs follows the{" "}
              <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
                Google API Services User Data Policy
              </a>
              , including its Limited Use requirements. We don&rsquo;t use it for advertising, sell it, or use it to train general AI models.
            </p>
          </section>

          <section>
            <h2>How we use AI</h2>
            <p>
              AI is what we do, so our tools may read what you send us: to sort an enquiry, write up a meeting, or draft a reply. We use them under business terms that
              don&rsquo;t let the supplier train its models on your information. A person makes every decision that matters to you. We never leave one to a machine alone.
            </p>
          </section>

          <section>
            <h2>Who else sees it</h2>
            <p>Only the people and companies who help us do the work:</p>
            <ol>
              <li>Supabase, which holds our database in London.</li>
              <li>Replit, which hosts our websites and AISS Team, and Cloudflare, which carries visitors to them.</li>
              <li>Google, for our email, calendar, and documents.</li>
              <li>Resend, which delivers email from our forms and platform.</li>
              <li>Anthropic, which makes the AI we use most.</li>
              <li>Specialists who work with us, such as our security tester, under a duty to keep it confidential.</li>
              <li>Our accountant, lawyers, insurers, and bank, when they need it.</li>
              <li>HMRC, a regulator, a court, or the police, if the law says we must.</li>
            </ol>
            <p>We don&rsquo;t sell personal information, and we don&rsquo;t share it so that anyone else can advertise to you.</p>
          </section>

          <section>
            <h2>When it leaves the UK</h2>
            <p>
              Some of those companies work in the United States and elsewhere. When your information goes with them, we rely on a safeguard that UK law recognises: a
              decision that the country or scheme protects it well enough, such as the UK&ndash;US data bridge, or a contract approved by the UK regulator. Ask us and
              we&rsquo;ll tell you which one applies.
            </p>
          </section>

          <section>
            <h2>How long we keep it</h2>
            <ol>
              <li>Enquiries that don&rsquo;t become work: two years after we last spoke.</li>
              <li>Client records: six years after the contract ends, in case of a dispute.</li>
              <li>Accounts and invoices: six years after the financial year they belong to, because the law says so.</li>
              <li>Security logs: up to 12 months.</li>
              <li>A note that you asked us not to contact you: for as long as we send anything, so that we don&rsquo;t forget.</li>
            </ol>
            <p>After that, we delete it.</p>
          </section>

          <section>
            <h2>How we keep it safe</h2>
            <p>
              Information is encrypted on its way to us and where it&rsquo;s stored. Each person here sees only what their job needs, and passwords and keys live in a
              vault. No system is perfect. If something goes wrong and it could seriously affect you, we&rsquo;ll tell you quickly and plainly.
            </p>
          </section>

          <section>
            <h2>Cookies</h2>
            <p>
              This website sets none, which is why no banner jumped out at you. There are no analytics or advertising trackers either. If that ever changes,
              we&rsquo;ll say so here first and ask where the law says we should.
            </p>
          </section>

          <section>
            <h2>What you can ask for</h2>
            <p>You have the right to:</p>
            <ol>
              <li>See the information we hold about you.</li>
              <li>Have it corrected or completed.</li>
              <li>Have it deleted.</li>
              <li>Limit how we use it while a question is sorted out.</li>
              <li>Object to how we use it. If it&rsquo;s marketing, we&rsquo;ll always stop.</li>
              <li>Take a copy with you, or have it sent to someone else.</li>
              <li>Change your mind, wherever we asked for your consent.</li>
            </ol>
            <p>
              Some of these depend on why we hold it. Email <Mail /> and we&rsquo;ll answer within a month. It&rsquo;s free. We may first check that you&rsquo;re you.
            </p>
          </section>

          <section>
            <h2>If you&rsquo;re unhappy</h2>
            <p>
              Tell us first, please, at <Mail />. We&rsquo;ll confirm we have your complaint within 30 days, look into it straight away, and tell you what we
              found and what we&rsquo;ve done.
            </p>
            <p>
              You can also complain to the Information Commissioner&rsquo;s Office, the UK&rsquo;s data protection regulator, at{" "}
              <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">
                ico.org.uk/make-a-complaint
              </a>{" "}
              or on 0303 123 1113.
            </p>
          </section>

          <section>
            <h2>Changes</h2>
            <p>When we change how we use information, we&rsquo;ll change this page and the date at the top. If it&rsquo;s a big change and we have your email, we&rsquo;ll write to you.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
