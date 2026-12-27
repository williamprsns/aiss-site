import { Footer, Header } from "@/components/Chrome";
import PrivacyBody from "@/components/PrivacyBody";

export const metadata = {
  alternates: { canonical: "https://privacy.aiss.studio/" },
  title: "Privacy | AISS",
  description: "What AISS collects, why, who sees it, how long we keep it, and how to have it corrected or deleted.",
};

export default function Privacy() {
  return (
    <>
      <Header page="privacy" />
      <PrivacyBody />
      <Footer />
    </>
  );
}
