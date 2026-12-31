"use client";

import { useSeen } from "@/lib/useTween";

const TOOLS = ["The quoting one", "The rota one", "The one for passwords", "The one for signing things", "The one only Sam can open"];

/** The second bill: every rented tool has its own price and its own margin. We're not another one of them. */
export default function Rented() {
  const [ref, seen] = useSeen<HTMLElement>(0.45);
  return (
    <div className="rent">
      <div>
        <h2 className="section-title">Every app you rent takes its cut</h2>
        <p className="section-lede">
          Each one is a business with its own margin to make, and you&rsquo;re paying it. Then a better one comes out, and you start again.
        </p>
        <p className="rent-turn">We don&rsquo;t sell any of them. We look at everything out there and do one of two things.</p>
        <dl className="rent-ways">
          <div>
            <dt>If one is clearly the best</dt>
            <dd>We find you the lowest price we can, talk it through with you, and set it up.</dd>
          </div>
          <div>
            <dt>If we can do it better</dt>
            <dd>We build it into your own system, around how you work. When you have an idea, or the AI improves, so does yours.</dd>
          </div>
        </dl>
      </div>
      <figure ref={ref} className={`nb rent-bill${seen ? " seen" : ""}`} aria-label="A list of rented apps, each one crossed out, replaced by one system of your own">
        <figcaption>
          <i className="dia" /> Going out every month
        </figcaption>
        <ul>
          {TOOLS.map((t, i) => (
            <li key={t} style={{ ["--i" as string]: i }}>
              <span>{t}</span>
              <span>per person</span>
            </li>
          ))}
        </ul>
        <p className="nb-hand nb-last">one system, and it&rsquo;s yours</p>
      </figure>
    </div>
  );
}
