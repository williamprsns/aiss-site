// The whole site as one private page, for looking at before anything goes live. See build.mjs.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Footer, Header, type Page } from "@/components/Chrome";
import ContactBody from "@/components/ContactBody";
import HomeBody from "@/components/HomeBody";
import PrivacyBody from "@/components/PrivacyBody";
import WorkBody from "@/components/WorkBody";

const read = (): Page => {
  const h = location.hash.slice(1);
  return h === "work" || h === "contact" || h === "privacy" ? h : "home";
};

function App() {
  const [page, setPage] = useState<Page>(read);
  useEffect(() => {
    const go = () => {
      if (location.hash === "#main") return;
      setPage(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  const Body = { home: HomeBody, work: WorkBody, contact: ContactBody, privacy: PrivacyBody }[page];
  return (
    <>
      <Header page={page} />
      <Body key={page} />
      <Footer />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
