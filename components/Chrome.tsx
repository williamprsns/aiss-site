import SayIt from "@/components/SayIt";
import { FooterMark, HeaderMark } from "@/components/Wordmark";
import { COMPANY, LINKEDIN, LINKS, SANDBOX } from "@/lib/links";

export type Page = "home" | "work" | "contact" | "privacy";

export function Header({ page }: { page: Page }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-row">
          <HeaderMark />
          <nav aria-label="Main">
            <a href={LINKS.work} aria-current={page === "work" ? "page" : undefined}>
              Work
            </a>
            <a href={SANDBOX}>Sandbox</a>
            <a href={LINKS.contact} className="nav-ask" aria-current={page === "contact" ? "page" : undefined}>
              Contact
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <FooterMark />
        <p>AISS. You ask, it&rsquo;s done.</p>
        <SayIt />
        <nav aria-label="Footer">
          <a href={LINKS.work}>Work</a>
          <a href={SANDBOX}>Sandbox</a>
          <a href={LINKS.contact}>Contact</a>
          <a href={LINKS.privacy}>Privacy</a>
          <a href={LINKEDIN}>LinkedIn</a>
        </nav>
        {COMPANY.number && (
          <p className="footer-legal">
            {COMPANY.name}. Registered in England and Wales, number {COMPANY.number}. Registered office: {COMPANY.office}.
          </p>
        )}
      </div>
    </footer>
  );
}
