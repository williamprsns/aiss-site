import Questions from "@/components/Questions";

const STEPS = [
  { name: "Audit", line: "We time the jobs that repeat and price each one." },
  { name: "Build", line: "We build what takes them over, on our servers or yours." },
  { name: "Partnership", line: "You message us. It gets done." },
];

/** Three steps, and the questions that come after them. */
export default function HowItGoes() {
  return (
    <div className="how">
      <div>
        <h2 className="section-title">Hand over the boring bit</h2>
        <ol className="how-steps">
          {STEPS.map((s) => (
            <li key={s.name}>
              <i className="dia" />
              <h3>{s.name}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </ol>
      </div>
      <Questions />
    </div>
  );
}
