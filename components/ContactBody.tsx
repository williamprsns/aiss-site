import AskDesk from "@/components/AskDesk";
import Questions from "@/components/Questions";
import { Dusk } from "@/components/Scenes";

export default function ContactBody() {
  return (
    <main id="main">
      <section className="contact page">
        <div className="wrap page-top" style={{ paddingTop: 0 }}>
          <h1 className="section-title">You ask</h1>
          <AskDesk />
        </div>
      </section>
      <section className="wrap fair" aria-label="Common questions">
        <Questions />
      </section>
      <Dusk />
    </main>
  );
}
