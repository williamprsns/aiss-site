import { pageMeta } from "@/lib/meta";
import { Footer, Header } from "@/components/Chrome";
import PrivacyBody from "@/components/PrivacyBody";

export const metadata = pageMeta({
  url: "https://privacy.aiss.studio/",
  title: "Privacy policy | AISS",
  description: "What AISS collects, why, who sees it, how long we keep it, and how to have it corrected or deleted.",
  share: "What we know about you",
});

export default function Privacy() {
  return (
    <>
      <Header page="privacy" />
      <PrivacyBody />
      <Footer />
    </>
  );
}
