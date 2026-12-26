import LetterForm from "@/components/LetterForm";

export default function ContactBody() {
  return (
    <main id="main">
      <section className="contact page">
        <div className="wrap page-top" style={{ paddingTop: 0 }}>
          <span className="label">Your turn</span>
          <h1 className="section-title">You ask</h1>
          <LetterForm />
        </div>
      </section>
    </main>
  );
}
