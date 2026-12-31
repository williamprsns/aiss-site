import AuditNotes from "@/components/AuditNotes";
import Questions from "@/components/Questions";

const AUDIT = {
  name: "Audit",
  line: "We visit or call the people who do the work and ask what eats their week. We're listening for the jobs they've stopped noticing. Then we time each one and price it, so you know what to fix first.",
};
const AFTER = [
  { name: "Build", line: "We build what takes them over, on our servers or yours." },
  { name: "Partnership", line: "This is the long bit. We look after what we built, and change it as your business does. You message us. It gets done." },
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
        <h2 className="section-title">Hand over the boring bit</h2>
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
