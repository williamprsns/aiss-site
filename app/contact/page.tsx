import { Footer, Header } from "@/components/Chrome";
import ContactBody from "@/components/ContactBody";

export const metadata = { title: "Contact | AISS" };

export default function Contact() {
  return (
    <>
      <Header page="contact" />
      <ContactBody />
      <Footer />
    </>
  );
}
