import { pageMeta } from "@/lib/meta";
import { Footer, Header } from "@/components/Chrome";
import ContactBody from "@/components/ContactBody";

export const metadata = pageMeta({
  url: "https://aiss.studio/contact/",
  title: "Contact AISS: tell us the job you’d hand over",
  description: "Tell us the job you’d like to hand over. Or start with the awkward questions: cost, mistakes, your data, and what happens if you leave.",
  share: "AISS | Contact",
});

export default function Contact() {
  return (
    <>
      <Header page="contact" />
      <ContactBody />
      <Footer />
    </>
  );
}
