import LetterForm from "@/components/LetterForm";
import Questions from "@/components/Questions";
import { Dusk } from "@/components/Scenes";

export default function ContactBody() {
  return (
    <main id="main">
      <section className="contact page">
        <div className="wrap page-top" style={{ paddingTop: 0 }}>
          <h1 className="section-title">You ask</h1>
          <LetterForm />
        </div>
      </section>
      <section className="wrap fair">
        <h2 className="section-title">Or ask the awkward one first</h2>
        <Questions />
      </section>
      <Dusk />
    </main>
  );
}
