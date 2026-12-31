"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEW, SANDBOX, TEAM_DEMO } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

const src = (img: string) => `${PREVIEW ? "" : "/"}own/${img}.webp`;
const W = 1200, H = 750, STAY = 4200;

/**
 * Our own system, on invented data: every picture is the real app in demo mode. `lift` is where each cut-out sits on its
 * screen (x, y, width, height, corner), so it can rise out of the exact place it came from. Cut-outs are id-0, id-1 and so on.
 */
const SCREENS: { id: string; name: string; line: string; to: string; lift: number[][] }[] = [
  { id: "home", name: "Calendar", line: "The day, laid out before you've sat down.", to: "/", lift: [[272, 205, 896, 70, 12], [446.8, 498, 111.9, 26, 6], [324, 696, 114.8, 29.5, 6]] },
  { id: "today", name: "Today", line: "What happened overnight, and the one thing that needs you.", to: "/today", lift: [[272, 299, 285.3, 102, 12], [577.3, 423.5, 285.3, 75.2, 12], [882.7, 449, 285.3, 241, 12]] },
  { id: "email", name: "Email", line: "Every inbox in one place, with the next step already found.", to: "/emails", lift: [[624, 345.8, 544, 242.2, 12], [278, 378, 326, 74, 10], [278, 456, 326, 74, 10]] },
  { id: "whatsapp", name: "WhatsApp", line: "Your chats, next to the work they're about.", to: "/whatsapp", lift: [[637, 332.6, 259.9, 58.0, 12], [908.5, 396.6, 246.5, 58.0, 12], [274, 398, 336, 66, 10], [274, 534, 336, 66, 10]] },
  { id: "meeting", name: "Meetings", line: "Nobody had to take the notes.", to: "/meetings", lift: [[336, 359, 768, 111.5, 12], [336, 486.5, 768, 110.0, 12], [336, 612.5, 768, 112.0, 12]] },
  { id: "pipeline", name: "Pipeline", line: "Nobody forgot to ring them back.", to: "/pipeline", lift: [[540, 357, 256, 170, 12], [808, 357, 256, 190, 12], [272, 357, 256, 186, 12]] },
  { id: "money", name: "Invoices", line: "Who's paid, who hasn't, and who's late.", to: "/finances", lift: [[272, 205, 215, 102, 12], [272, 549, 440, 126, 12], [728, 551, 440, 126, 12]] },
  { id: "budget", name: "Budgets", line: "Six months ahead, and it adds itself up.", to: "/budgets", lift: [[272, 435, 896, 280.3, 12], [574.7, 291, 290.7, 128, 12]] },
  { id: "bank", name: "Bank accounts", line: "Barclays and Revolut, on one page.", to: "/finances/personal", lift: [[953, 219, 215, 118, 12], [272, 427, 440, 318, 12], [728, 427, 440, 323, 12]] },
  { id: "files", name: "Files", line: "Write it, sign it, send it. Same place.", to: "/documents", lift: [[272, 89, 440, 358, 12], [912.8, 77, 117.1, 44, 8], [1037.8, 77, 130.2, 44, 8]] },
  { id: "vault", name: "Passwords", line: "Someone left on Friday. So did their passwords.", to: "/vault", lift: [[273, 331, 894, 93, 10], [273, 425, 894, 92, 10], [806.2, 77, 95.5, 44, 8]] },
  { id: "video", name: "Video", line: "Cuts the pauses, writes the captions.", to: "/video", lift: [[786, 146, 246, 451, 4], [305, 661, 830, 57, 8], [369, 266, 271, 44, 8]] },
  { id: "agents", name: "Agents", line: "Every agent, and the tools it works with.", to: "/stack", lift: [[272, 183, 215, 168, 12], [499, 183, 215, 168, 12], [726, 183, 215, 168, 12], [953, 183, 215, 168, 12]] },
  { id: "news", name: "News", line: "What changed this morning, and why it matters to you.", to: "/news", lift: [[272, 523, 896, 108, 12], [272, 407, 896, 108, 12]] },
  { id: "people", name: "Points", line: "Friendly. Mostly.", to: "/people", lift: [[574.7, 177, 290.7, 132, 12], [272, 177, 290.7, 132, 12]] },
  { id: "progress", name: "Progress", line: "What got done, day by day.", to: "/progress", lift: [[272, 145, 896, 274, 12], [272, 435, 896, 315, 12]] },
  { id: "ask", name: "Ask", line: "Or skip all that, and just ask it.", to: "/", lift: [[837.7, 434.5, 185.3, 36.0, 16], [449, 482.5, 468.4, 178.5, 6]] },
];

/** The widest cut-outs again, from the app's own phone layout (width, height): id-0-m and so on. */
const PHONE: Record<string, number[][]> = {"home": [[388, 126]], "budget": [[388, 212]], "meeting": [[388, 134], [388, 130], [388, 112]], "news": [[388, 128], [388, 108]], "progress": [[388, 302], [388, 334]], "vault": [[385, 202], [385, 149]]};

/** On a phone the cut-outs stack in front of the screen, big enough to read. This is how many fit. */
const onPhone = (id: string, lift: number[][]) => {
  let tall = 0, n = 0;
  for (const [i, l] of lift.entries()) {
    const [w, h] = PHONE[id]?.[i] ?? [l[2], l[3]];
    tall += h * Math.min(0.78, 350 / w) + 10;
    if (n && tall > 330) break;
    n++;
  }
  return n;
};

export default function OwnSystem() {
  const [ref, seen] = useSeen<HTMLElement>(0.35);
  const stage = useRef<HTMLAnchorElement>(null);
  const names = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const s = SCREENS[at];

  useEffect(() => {
    if (!seen || held || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setAt((at + 1) % SCREENS.length), STAY);
    return () => window.clearTimeout(t);
  }, [seen, held, at]);
  // Fetch the next one early, so it's there when its turn comes.
  useEffect(() => {
    if (!seen) return;
    const n = SCREENS[(at + 1) % SCREENS.length];
    [n.id, ...n.lift.map((_, i) => `${n.id}-${i}${PHONE[n.id]?.[i] && innerWidth < 600 ? "-m" : ""}`)].forEach((x) => (new Image().src = src(x)));
  }, [seen, at]);

  // On a phone the names slide sideways: keep the current one in the middle.
  useEffect(() => {
    const row = names.current, b = row?.children[at] as HTMLElement | undefined;
    if (row && b && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [at]);

  const lean = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--mx", String((e.clientX - r.left) / r.width - 0.5));
    stage.current.style.setProperty("--my", String((e.clientY - r.top) / r.height - 0.5));
  };

  return (
    <section ref={ref} className={`own${seen ? " seen" : ""}`}>
      <div className="wrap own-top">
        <h2 className="section-title">We run on it too</h2>
        <p>
          <a href={TEAM_DEMO("/")} className="button">
            Open our demo
          </a>
          <a href={SANDBOX} className="ghost">
            See the sandbox
          </a>
        </p>
      </div>

      <a ref={stage} className="own-stage" href={TEAM_DEMO(s.to)} aria-label={`${s.name}: open it in our demo`} onPointerMove={lean}>
        <span className="own-tilt">
          <span className="own-screen">{seen && <img key={s.id} src={src(s.id)} width={W} height={H} alt="" />}</span>
          <span className="own-lifts">
            {seen &&
              s.lift.map(([x, y, w, h, r], i) => (
                <picture
                  key={s.id + i}
                  className={`own-lift${i >= onPhone(s.id, s.lift) ? " spare" : ""}`}
                  style={{
                    ["--r" as string]: `${(r / w) * 100}% / ${(r / h) * 100}%`,
                    ["--x" as string]: `${(x / W) * 100}%`,
                    ["--y" as string]: `${(y / H) * 100}%`,
                    ["--w" as string]: `${(w / W) * 100}%`,
                    ["--px" as string]: w,
                    ["--pm" as string]: PHONE[s.id]?.[i]?.[0] ?? w,
                    ["--i" as string]: i,
                    // Out from the middle, so they part rather than pile up.
                    ["--dx" as string]: ((x + w / 2) / W - 0.55).toFixed(3),
                    ["--dy" as string]: (((y + h / 2) / H - 0.5) * (y > H / 2 ? 0.35 : 1)).toFixed(3),
                    ["--grow" as string]: w > 700 ? 0.05 : w > 400 ? 0.12 : w > 116 ? 0.28 : 0.5,
                  }}
                >
                  {PHONE[s.id]?.[i] && <source media="(max-width: 599px)" srcSet={src(`${s.id}-${i}-m`)} />}
                  <img src={src(`${s.id}-${i}`)} alt="" />
                </picture>
              ))}
          </span>
        </span>
      </a>

      <p className="own-line" key={s.id}>
        {s.line}
      </p>
      <ul className="own-names" ref={names}>
        {SCREENS.map((x, i) => (
          <li key={x.id}>
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => {
                setAt(i);
                setHeld(true);
              }}
            >
              {x.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
