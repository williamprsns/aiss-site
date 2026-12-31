import AuditNotes from "@/components/AuditNotes";
import Questions from "@/components/Questions";

const AUDIT = {
  name: "Audit",
  line: "We don't stop at the boss. Everyone who's happy to talk gets a few minutes on the phone, and a WhatsApp group where they can tell us what's slowing them down. The aim is to make their jobs easier, because that's where your profit is. Then we time each one and price it, so you know what to fix first.",
};
const AFTER = [
  { name: "Build", line: "We build what takes them over, on our servers or yours." },
  { name: "Partnership", line: "This is the long bit. We look after what we built, and change it as your business does. When something better comes out, yours gets it. You message us. It gets done." },
];

function Step({ name, line }: { name: string; line: string }) {
  return (
    <li>
      <i className="dia" />
      <h3>{name}</h3>
      <p>{line}</p>
    </li>
  );
}

/** Three steps, the audit with a page of its notes, and the questions that come after them. */
export default function HowItGoes() {
  return (
    <div className="how">
      <div>
        <h2 className="section-title">What would you fix tomorrow?</h2>
        <ol className="how-steps">
          <Step {...AUDIT} />
        </ol>
      </div>
      <AuditNotes />
      <ol className="how-steps how-after" start={2}>
        {AFTER.map((s) => (
          <Step key={s.name} {...s} />
        ))}
      </ol>
      <Questions />
    </div>
  );
}
