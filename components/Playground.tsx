"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Typed from "@/components/Typed";
import { Wordmark } from "@/components/Wordmark";
import { DEAL_STAGES, START, TEAM, fileTo, newId, newSecret, pounds, type Data, type Login, type Mail } from "@/lib/playground";
import { useTween } from "@/lib/useTween";

const APPS = [
  { key: "mail", short: "Emails", icon: "M3 6h18v12H3zM3 7l9 6 9-6" },
  { key: "logins", short: "Passwords", icon: "M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" },
  { key: "bills", short: "Finances", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
  { key: "deals", short: "Pipeline", icon: "M4 20V12M10 20V7M16 20v-6M21 20H3" },
] as const;
type App = (typeof APPS)[number]["key"];
type Side = "lap" | "pho";
type Change = (d: Data) => Data;
type ViewProps = { side: Side; data: Data; act: (change: Change) => void; say: (text: string) => void };

const HINT = "Add something on one. The other already knows.";
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function Playground() {
  const [app, setApp] = useState<App>("mail");
  const [seen, setSeen] = useState<Record<Side, Data>>({ lap: START, pho: START });
  const [courier, setCourier] = useState<{ from: Side; n: number } | null>(null);
  const [said, setSaid] = useState({ text: HINT, n: 0 });
  const [broken, setBroken] = useState(false);
  const [round, setRound] = useState(0);
  const [small, setSmall] = useState(false);
  const desk = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    // On a phone the laptop is too small to tap, so it just follows along.
    const mq = window.matchMedia("(max-width: 640px)");
    const on = () => setSmall(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const say = useCallback((text: string) => setSaid((s) => ({ text, n: s.n + 1 })), []);

  /** Changes the screen you touched now, and the other one when the diamond lands. */
  const act = (from: Side) => (change: Change) => {
    const to: Side = from === "lap" ? "pho" : "lap";
    setSeen((s) => ({ ...s, [from]: change(s[from]) }));
    setCourier((c) => ({ from, n: (c?.n ?? 0) + 1 }));
    later(() => setSeen((s) => ({ ...s, [to]: change(s[to]) })), calm() ? 0 : 520);
  };

  const smash = () => {
    if (broken) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    // Everything drops to the bottom of its own screen, and lands badly.
    desk.current?.querySelectorAll<HTMLElement>(".pg-screen").forEach((screen) => {
      const floor = screen.getBoundingClientRect().bottom;
      screen.querySelectorAll<HTMLElement>(".bk").forEach((el, i) => {
        el.style.setProperty("--fall", `${Math.max(0, floor - el.getBoundingClientRect().bottom - Math.random() * 26)}px`);
        el.style.setProperty("--slip", `${Math.random() * 50 - 25}px`);
        el.style.setProperty("--spin", `${Math.random() * 50 - 25}deg`);
        el.style.setProperty("--wait", `${(i % 7) * 35}ms`);
      });
    });
    setBroken(true);
    say("Well, you were invited to.");
    later(() => {
      setSeen({ lap: START, pho: START });
      setBroken(false);
      setRound((r) => r + 1);
      say("There. Put back as it was, and it isn't even morning.");
    }, 2100);
  };

  const rolls = courier?.n ?? 0;
  const current = APPS.find((a) => a.key === app)!;
  const device = (side: Side) => {
    const props = { side, data: seen[side], act: act(side), say };
    return (
      <div className="pg-app" key={round}>
        <nav className="pg-nav bk" aria-label={side === "lap" ? "Laptop screens" : "Phone screens"}>
          {side === "lap" && <Wordmark folded={false} tone="light" className="pg-mark" />}
          {APPS.map((a) => (
            <button key={a.key} type="button" aria-pressed={a.key === app} onClick={() => setApp(a.key)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={a.icon} />
              </svg>
              {a.short}
            </button>
          ))}
        </nav>
        <div className="pg-main">
          <div className="pg-top bk">
            {side === "pho" ? <Wordmark folded={false} tone="dark" className="pg-mark" /> : <strong>{current.short}</strong>}
            <span className="pg-me">AM</span>
          </div>
          <div className="pg-view" key={app}>
            {app === "mail" && <Inbox {...props} />}
            {app === "logins" && <Vault {...props} />}
            {app === "bills" && <Bills {...props} />}
            {app === "deals" && <Deals {...props} />}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="pg">
      <p className="pg-box">
        Or there&rsquo;s the toy version <small>ages 3 and up, no batteries</small>
      </p>

      <div ref={desk} className={`pg-desk${broken ? " broken" : ""}`}>
        <div className="pg-lap" inert={small || broken} aria-hidden={small || undefined}>
          <svg className="pg-key" viewBox="0 0 60 40" aria-hidden="true" style={{ transform: `rotateX(${rolls * 540}deg)` }}>
            <path d="M58 20H28M28 20C32 6 22 1 14 4S8 18 28 20M28 20C32 34 22 39 14 36S8 22 28 20" />
          </svg>
          <div className="pg-lid">
            <div className="pg-screen">{device("lap")}</div>
          </div>
          <div className="pg-base">
            <i className="dia" />
          </div>
          {["left", "right"].map((w) => (
            <span key={w} className={`pg-wheel ${w}`} style={{ transform: `rotate(${rolls * 360}deg)` }} aria-hidden="true">
              <i className="dia" />
            </span>
          ))}
        </div>
        <svg className="pg-string" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 8C30 70 60 60 100 20" />
        </svg>
        <div className="pg-pho" inert={broken}>
          <div className="pg-screen">{device("pho")}</div>
        </div>
        {courier && <i key={courier.n} className={`dia pg-courier from-${courier.from}`} aria-hidden="true" />}
      </div>

      <div className="pg-foot">
        <p className="pg-said" role="status">
          <Typed key={said.n} text={said.text} run={said.n} ms={18} />
        </p>
        <div className="pg-buttons">
          <button type="button" className="ghost pg-smash" onClick={smash} disabled={broken}>
            Break it
          </button>
        </div>
      </div>
    </div>
  );
}

/** One line to put your own thing in. */
function Add({ label, hint, button, extra, onAdd }: { label: string; hint: string; button: string; extra?: ReactNode; onAdd: (text: string, form: HTMLFormElement) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const text = String(new FormData(form).get("text") ?? "").trim();
    if (!text) return form.querySelector("input")?.focus();
    onAdd(text, form);
    form.reset();
  };
  return (
    <form className="pg-add bk" onSubmit={submit}>
      <input name="text" aria-label={label} placeholder={hint} maxLength={70} autoComplete="off" />
      {extra}
      <button type="submit">{button}</button>
    </form>
  );
}

function Inbox({ side, data, act, say }: ViewProps) {
  const [openId, setOpenId] = useState<string | null>(side === "lap" ? data.mail[0]?.id : null);
  const open = data.mail.find((m) => m.id === openId);
  const add = (text: string) => {
    const client = fileTo(text);
    const mail: Mail = {
      id: newId(), from: "You", subject: text, body: text, client, at: "Now", fresh: true,
      draft: "Thank you for this. It's in hand, and you'll have an answer by morning.",
    };
    act((d) => ({ ...d, mail: [mail, ...d.mail] }));
    if (side === "lap") setOpenId(mail.id);
    say(client === "New lead" ? "Nobody we know, so it's filed as a new lead." : `Read, and filed to ${client}.`);
  };
  const reading = open && (
    <Reading
      key={open.id}
      mail={open}
      back={side === "pho" ? () => setOpenId(null) : undefined}
      send={(text) => {
        act((d) => ({ ...d, mail: d.mail.map((m) => (m.id === open.id ? { ...m, sent: text } : m)) }));
        say("Sent. That's one fewer for tonight.");
      }}
    />
  );
  if (side === "pho" && reading) return reading;
  return (
    <div className="pg-inbox">
      <div>
        <Add label="Send yourself an email" hint="Email yourself" button="Send" onAdd={add} />
        <ul className="pg-list">
          {data.mail.map((m) => (
            <li key={m.id} className={`bk${m.fresh ? " fresh" : ""}`}>
              <button type="button" className="pg-mail" aria-current={m.id === openId || undefined} onClick={() => setOpenId(m.id)}>
                <i className={`dia${m.sent ? " off" : ""}`} />
                <b>{m.from}</b>
                <time>{m.sent ? "Replied" : m.at}</time>
                <span>{m.subject}</span>
                <em>{m.client}</em>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {side === "lap" && reading}
    </div>
  );
}

function Reading({ mail, back, send }: { mail: Mail; back?: () => void; send: (text: string) => void }) {
  const [reply, setReply] = useState("");
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    if (!writing) return;
    if (calm()) {
      setReply(mail.draft);
      setWriting(false);
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setReply(mail.draft.slice(0, i));
      if (i >= mail.draft.length) setWriting(false);
    }, 16);
    return () => window.clearInterval(id);
  }, [writing, mail.draft]);
  return (
    <div className="pg-read">
      {back && (
        <button type="button" className="pg-back bk" onClick={back}>
          All emails
        </button>
      )}
      <div className="pg-letter bk">
        <h4>{mail.subject}</h4>
        <small>
          {mail.from}, filed to {mail.client}
        </small>
        <p>{mail.body}</p>
      </div>
      {mail.sent ? (
        <p className="pg-sent bk">{mail.sent}</p>
      ) : (
        <div className="pg-reply bk">
          <textarea aria-label={`Reply to ${mail.from}`} placeholder="Write back, or let us" value={reply} readOnly={writing} maxLength={240} onChange={(e) => setReply(e.target.value)} />
          <div>
            <button type="button" className="pg-soft" disabled={writing} onClick={() => setWriting(true)}>
              Write it for me
            </button>
            <button type="button" className="pg-go" disabled={writing || !reply.trim()} onClick={() => send(reply.trim())}>
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const GLYPHS = "◆AISS#%&?+=7319";
/** Dots that shiver when you point at them, and decode when you ask. */
function Secret({ login }: { login: Login }) {
  const [shown, setShown] = useState(false);
  const [text, setText] = useState("••••••••••");
  useEffect(() => {
    if (!shown || calm()) {
      setText(shown ? login.secret : "••••••••••");
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setText(login.secret.slice(0, i) + [...login.secret.slice(i)].map(() => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join(""));
      if (i >= login.secret.length) window.clearInterval(id);
    }, 34);
    return () => window.clearInterval(id);
  }, [shown, login.secret]);
  return (
    <span className="pg-secret">
      <code aria-hidden={!shown}>{text}</code>
      <button type="button" aria-label={`${shown ? "Hide" : "Show"} the ${login.site} password`} onClick={() => setShown(!shown)}>
        {shown ? "Hide" : "Show"}
      </button>
    </span>
  );
}

function Vault({ side, data, act, say }: ViewProps) {
  const add = (site: string) => {
    const login: Login = { id: newId(), site, user: "alex@demo.example", secret: newSecret(), seen: [], fresh: true };
    act((d) => ({ ...d, logins: [login, ...d.logins] }));
    say(`A new password for ${site}. You'll never have to remember it.`);
  };
  const toggle = (login: Login, who: string) => {
    const had = login.seen.includes(who);
    act((d) => ({
      ...d,
      logins: d.logins.map((l) => (l.id === login.id ? { ...l, seen: had ? l.seen.filter((x) => x !== who) : [...l.seen.filter((x) => x !== who), who] } : l)),
    }));
    if (had) say(`${who} can't see ${login.site} any more.`);
    else say(login.seen.length === TEAM.length - 1 ? "Shared with everyone. So, not much of a secret." : `${who} can now see ${login.site}.`);
  };
  return (
    <>
      <Add label="Name a site to make a login for" hint={side === "lap" ? "Name a site, we'll make the password" : "Name a site"} button="Add" onAdd={add} />
      <ul className="pg-list">
        {data.logins.map((l) => (
          <li key={l.id} className={`pg-login bk${l.fresh ? " fresh" : ""}`}>
            <span className="pg-tile">{l.site[0].toUpperCase()}</span>
            <span className="pg-two">
              <b>{l.site}</b>
              <small>{l.seen.length ? `Shared with ${l.seen.join(", ")}` : "Only you"}</small>
            </span>
            <Secret login={l} />
            <span className="pg-who">
              {TEAM.map((t) => (
                <button key={t} type="button" aria-pressed={l.seen.includes(t)} aria-label={`${t} can see ${l.site}`} title={t} onClick={() => toggle(l, t)}>
                  {t[0]}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Bills({ side, data, act, say }: ViewProps) {
  const sum = (paid: boolean) => data.bills.reduce((t, b) => t + (b.paid === paid ? b.amount : 0), 0);
  const owed = useTween(sum(false), 600);
  const paid = useTween(sum(true), 600);
  const add = (client: string, form: HTMLFormElement) => {
    const typed = Number(String(new FormData(form).get("amount") ?? "").replace(/[^\d.]/g, ""));
    const amount = Math.min(Math.round(typed) || 500, 999_999_999);
    act((d) => ({ ...d, bills: [{ id: newId(), client, amount, paid: false, fresh: true }, ...d.bills] }));
    say(
      amount >= 1_000_000
        ? `${pounds(amount)}! Do introduce us to ${client}.`
        : amount < 10
          ? `${pounds(amount)}. The stamp cost more than that.`
          : `${pounds(amount)} to ${client}. We'll do the chasing.`,
    );
  };
  const mark = (id: string, now: boolean) => {
    act((d) => ({ ...d, bills: d.bills.map((b) => (b.id === id ? { ...b, paid: now } : b)) }));
    say(
      !now
        ? "Unpaid again. We won't mention it."
        : data.bills.every((b) => b.paid || b.id === id)
          ? "Nobody owes you anything. Savour it."
          : "Paid. No awkward phone call needed.",
    );
  };
  return (
    <>
      <div className="pg-sums">
        <p className="bk">
          <b>{pounds(owed)}</b>
          <small>owed to you</small>
        </p>
        <p className="bk">
          <b>{pounds(paid)}</b>
          <small>paid</small>
        </p>
      </div>
      <Add
        label="Who the invoice is for"
        hint={side === "lap" ? "Invoice someone" : "Client"}
        button="Add"
        extra={<input className="pg-amount" name="amount" aria-label="Amount in pounds" placeholder="£500" inputMode="numeric" maxLength={12} autoComplete="off" />}
        onAdd={add}
      />
      <ul className="pg-list">
        {data.bills.map((b) => (
          <li key={b.id} className={`pg-bill bk${b.fresh ? " fresh" : ""}${b.paid ? " paid" : ""}`}>
            <b>{b.client}</b>
            <span>{pounds(b.amount)}</span>
            {b.paid ? (
              <button type="button" className="pg-undo" aria-label={`Mark ${b.client} as not paid`} onClick={() => mark(b.id, false)}>
                <em>Paid</em>
                <small>undo</small>
              </button>
            ) : (
              <button type="button" aria-label={`Mark ${b.client} as paid`} onClick={() => mark(b.id, true)}>
                Mark paid
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Deals({ side, data, act, say }: ViewProps) {
  const [stage, setStage] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const move = (id: string, to: number) => {
    const deal = data.deals.find((d) => d.id === id);
    if (!deal || deal.stage === to) return;
    act((d) => ({ ...d, deals: d.deals.map((x) => (x.id === id ? { ...x, stage: to, fresh: true } : x)) }));
    if (side === "pho") setStage(to);
    const won = to === DEAL_STAGES.length - 1;
    if (won && data.deals.every((d) => d.id === id || d.stage === to)) say("Everything won. Take the afternoon off.");
    else say(won ? `${deal.name}, won. Well played.` : `${deal.name} moved to ${DEAL_STAGES[to].toLowerCase()}.`);
  };
  const add = (name: string) => {
    act((d) => ({ ...d, deals: [{ id: newId(), name, next: "Send a hello", stage: 0, fresh: true }, ...d.deals] }));
    setStage(0);
    say(`${name}, in the pipeline. Now move them along.`);
  };
  const column = (n: number) => (
    <ul
      key={n}
      className={`pg-col${over === n ? " over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(n);
      }}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(null);
        move(e.dataTransfer.getData("text/plain"), n);
      }}
    >
      {data.deals
        .filter((d) => d.stage === n)
        .map((d) => (
          <li
            key={d.id}
            className={`pg-deal bk${d.fresh ? " fresh" : ""}${n === 3 ? " won" : ""}`}
            draggable={side === "lap"}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", d.id)}
          >
            <b>{d.name}</b>
            <small>{n === 3 ? "Signed" : d.next}</small>
            {n < 3 ? (
              <button type="button" aria-label={`Move ${d.name} to ${DEAL_STAGES[n + 1]}`} onClick={() => move(d.id, n + 1)}>
                {DEAL_STAGES[n + 1]}
                <i className="dia" />
              </button>
            ) : (
              <i className="dia pg-win" />
            )}
          </li>
        ))}
    </ul>
  );
  const count = (n: number) => data.deals.filter((d) => d.stage === n).length;
  return (
    <>
      <Add label="Add a lead" hint={side === "lap" ? "Who would you love to win?" : "Who's next?"} button="Add" onAdd={add} />
      <div className="pg-stages">
        {DEAL_STAGES.map((s, n) =>
          side === "pho" ? (
            <button key={s} type="button" className="bk" aria-pressed={n === stage} onClick={() => setStage(n)}>
              {s} <b>{count(n)}</b>
            </button>
          ) : (
            <span key={s} className="bk">
              {s} <b>{count(n)}</b>
            </span>
          ),
        )}
      </div>
      <div className="pg-cols">{side === "pho" ? column(stage) : DEAL_STAGES.map((_, n) => column(n))}</div>
    </>
  );
}
