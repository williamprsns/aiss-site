"use client";

import Row from "@/components/Row";
import type { ReactNode } from "react";
import Candles from "@/components/Candles";
import { useSeen } from "@/lib/useTween";

const Defs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <linearGradient id="tr-cream" x1="0" x2="1">
        <stop offset="0" stopColor="#c9c0b0" />
        <stop offset=".25" stopColor="#f6f1e8" />
        <stop offset=".7" stopColor="#ece4d6" />
        <stop offset="1" stopColor="#a39a8b" />
      </linearGradient>
      <linearGradient id="tr-navy" x1="0" x2="1">
        <stop offset="0" stopColor="#16283f" />
        <stop offset=".35" stopColor="#3b587d" />
        <stop offset="1" stopColor="#101e31" />
      </linearGradient>
      <linearGradient id="tr-wood" x1="0" x2="1">
        <stop offset="0" stopColor="#8d6b45" />
        <stop offset=".4" stopColor="#c9a273" />
        <stop offset="1" stopColor="#755533" />
      </linearGradient>
    </defs>
  </svg>
);

const Dia = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -10 L8 0 L0 10 L-8 0Z" fill="#5fbf95" />
);
const Ground = () => <ellipse cx="140" cy="186" rx="104" ry="9" fill="#050b14" opacity=".45" />;

/** Each trade gets its own small object, drawn like the coffee cup, with one line of handwriting. */
const TRADES: { who: string; tag: string; added: string; alt: string; art: ReactNode }[] = [
  {
    who: "An events company",
    tag: "Built for a client",
    added: "Crew rotas, kit tracking, and a 3D tent designer",
    alt: "A tent that pitches itself. Its tag reads: 120 guests, 119 chairs.",
    art: (
      <>
        <g className="t-poles" stroke="#b48c5c" strokeWidth="5" strokeLinecap="round">
          <path d="M96 78 V182" />
          <path d="M170 78 V182" />
          <path d="M44 124 L36 184" />
          <path d="M222 124 L230 184" />
        </g>
        <path className="t-canvas" d="M22 134 Q70 122 96 58 Q133 116 170 58 Q196 122 244 134 Q222 140 208 156 Q170 124 133 152 Q96 124 58 156 Q44 140 22 134Z" fill="url(#tr-cream)" />
        <g className="t-lights" fill="#ffe2a0">
          {[70, 92, 114, 152, 174, 196].map((x, i) => (
            <circle key={x} cx={x} cy={150 + (i % 2) * 5} r="3" />
          ))}
        </g>
        <g className="t-tag">
          <path d="M218 96 L294 86 L300 134 L224 144 L212 122Z" fill="#fffaf0" />
          <circle cx="221" cy="118" r="3" fill="#14243b" />
          <text className="hand" x="231" y="112" transform="rotate(-7 231 112)">120 guests</text>
          <text className="hand" x="233" y="130" transform="rotate(-7 233 130)">119 chairs</text>
        </g>
      </>
    ),
  },
  {
    who: "A dental practice",
    tag: "How it would bend",
    added: "A booking assistant, recall reminders, and treatment plans",
    alt: "A tooth being brushed. The card beside it reads: see you in six months. We'll remember.",
    art: (
      <>
        <path d="M62 60 Q84 38 108 54 Q132 38 154 60 Q168 82 152 114 Q146 132 142 166 Q138 186 126 172 Q120 144 108 142 Q96 144 90 172 Q78 186 74 166 Q70 132 64 114 Q48 82 62 60Z" fill="url(#tr-cream)" />
        <g className="d-shine">
          <Dia x={78} y={76} s={0.7} />
          <Dia x={138} y={96} s={0.5} />
        </g>
        <g className="d-brush">
          <rect x="92" y="84" width="140" height="13" rx="6.5" fill="url(#tr-navy)" />
          <path d="M96 84 h40 v-15 h-40z" fill="#e9e2d5" />
          <path d="M104 84 v-15 M112 84 v-15 M120 84 v-15 M128 84 v-15" stroke="#5fbf95" strokeWidth="3" />
        </g>
        <g className="d-card">
          <rect x="176" y="118" width="104" height="70" rx="4" fill="#fffaf0" transform="rotate(5 227 148)" />
          <text className="hand" x="187" y="141" transform="rotate(5 187 141)">see you in 6</text>
          <text className="hand" x="186" y="158" transform="rotate(5 186 158)">months. we&rsquo;ll</text>
          <text className="hand" x="185" y="174" transform="rotate(5 185 174)">remember.</text>
        </g>
      </>
    ),
  },
  {
    who: "A farm",
    tag: "How it would bend",
    added: "Field records, livestock movements, and grant deadlines",
    alt: "A sheep hopping a gate. A sign reads: counting sheep, wide awake.",
    art: (
      <>
        <g stroke="#b48c5c" strokeWidth="6" strokeLinecap="round">
          <path d="M150 126 V186 M214 126 V186" />
          <path d="M144 140 H220 M144 160 H220" />
        </g>
        <g className="f-sheep">
          <path d="M70 158 V184 M84 160 V184 M108 160 V184 M120 158 V184" stroke="#1b2f4a" strokeWidth="6" strokeLinecap="round" />
          <path d="M52 132 Q42 114 60 108 Q64 90 84 96 Q98 82 112 96 Q134 92 134 112 Q148 124 134 138 Q132 160 112 156 Q98 168 84 158 Q62 164 58 146 Q46 144 52 132Z" fill="url(#tr-cream)" />
          <path d="M128 104 Q150 98 156 116 Q156 134 140 134 Q126 130 128 104Z" fill="#1b2f4a" />
          <path d="M130 106 Q118 100 116 110 Q122 116 132 112Z" fill="#1b2f4a" />
          <circle cx="144" cy="114" r="2.4" fill="#f4efe6" />
          <Dia x={119} y={113} s={0.6} />
        </g>
        <g className="f-sign">
          <rect x="189" y="70" width="110" height="46" rx="3" fill="#fffaf0" transform="rotate(4 236 92)" />
          <text className="hand" x="199" y="89" transform="rotate(4 199 89)">counting sheep,</text>
          <text className="hand" x="198" y="106" transform="rotate(4 198 106)">wide awake</text>
        </g>
      </>
    ),
  },
  {
    who: "An investment company",
    tag: "How it would bend",
    added: "Deal flow, portfolio reports, and board packs",
    alt: "Stacks of coins growing taller. A note reads: up, mostly.",
    art: (
      <>
        {[
          { x: 48, n: 3 },
          { x: 98, n: 5 },
          { x: 148, n: 4 },
          { x: 198, n: 8 },
        ].map((c, i) => (
          <g key={c.x} className="i-stack" style={{ ["--i" as string]: i }}>
            {Array.from({ length: c.n }, (_, k) => (
              <g key={k} className="i-coin" style={{ ["--k" as string]: k }}>
                <path d={`M${c.x} ${176 - k * 13} v8 a22 7 0 0 0 44 0 v-8z`} fill="#a89c86" />
                <ellipse cx={c.x + 22} cy={176 - k * 13} rx="22" ry="7" fill={k === c.n - 1 && i === 3 ? "#5fbf95" : "#f1eadd"} />
              </g>
            ))}
          </g>
        ))}
        <g className="i-note">
          <rect x="40" y="44" width="86" height="34" rx="3" fill="#fffaf0" transform="rotate(-6 83 61)" />
          <text className="hand" x="52" y="70" transform="rotate(-6 52 70)">up, mostly</text>
        </g>
      </>
    ),
  },
  {
    who: "An estate agent",
    tag: "How it would bend",
    added: "Viewings, chain updates, and offers side by side",
    alt: "A house sign that flips from for sale to sold. Below it: sea views, if you lean.",
    art: (
      <>
        <path d="M34 184 V118 L80 80 L126 118 V184Z" fill="url(#tr-cream)" />
        <path d="M24 122 L80 74 L136 122" fill="none" stroke="#3b587d" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="68" y="142" width="26" height="42" rx="3" fill="#1b2f4a" />
        <Dia x={81} y={160} s={0.6} />
        <rect x="44" y="126" width="18" height="18" rx="2" fill="#ffe2a0" className="e-window" />
        <rect x="100" y="126" width="18" height="18" rx="2" fill="#3b587d" />
        <path d="M172 60 V186" stroke="#b48c5c" strokeWidth="7" strokeLinecap="round" />
        <g className="e-sign">
          <rect x="180" y="62" width="92" height="48" rx="3" fill="#fffaf0" />
          <text className="sign e-sale" x="226" y="92">For sale</text>
          <text className="sign e-sold" x="226" y="93">Sold</text>
        </g>
        <rect x="184" y="118" width="84" height="34" rx="2" fill="#e9e2d5" />
        <text className="hand small" x="194" y="132">sea views</text>
        <text className="hand small" x="194" y="146">(if you lean)</text>
      </>
    ),
  },
  {
    who: "A shop",
    tag: "How it would bend",
    added: "Stock counts, reorders, and one inbox for every customer",
    alt: "A till printing a receipt for one free weekend.",
    art: (
      <>
        <g className="s-receipt">
          <path d="M102 26 h84 v104 h-84z" fill="#fffaf0" />
          <text className="hand small" x="112" y="48">1 x weekend</text>
          <text className="hand small" x="112" y="66">1 x lie-in</text>
          <path d="M112 76 h64" stroke="#c9c0b0" strokeWidth="1.5" strokeDasharray="3 3" />
          <text className="hand small" x="112" y="94">total: free</text>
        </g>
        <path d="M72 116 H216 L232 184 H56Z" fill="url(#tr-navy)" />
        <rect x="92" y="112" width="104" height="8" rx="4" fill="#060d18" />
        <g fill="#f1eadd">
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} className="s-key" style={{ ["--k" as string]: r * 4 + c }} x={88 + c * 20} y={130 + r * 15} width="14" height="10" rx="2.5" />))}
        </g>
        <rect x="176" y="130" width="28" height="40" rx="4" fill="#5fbf95" />
        <path d="M46 184 H242 V190 H46Z" fill="#101e31" />
      </>
    ),
  },
];

function Trade({ t }: { t: (typeof TRADES)[number] }) {
  const [ref, seen] = useSeen<HTMLLIElement>(0.6);
  return (
    <li ref={ref} className={`trade${seen ? " seen" : ""}`}>
      <svg viewBox="0 0 300 200" role="img" aria-label={t.alt}>
        <Ground />
        {t.art}
      </svg>
      <div>
        <p className="trade-tag">{t.tag}</p>
        <h3>{t.who}</h3>
        <p>{t.added}</p>
      </div>
    </li>
  );
}

export default function Trades() {
  return (
    <>
      <Defs />
      <Row className="trades" label="How it bends for each trade">
        {TRADES.map((t) => (
          <Trade key={t.who} t={t} />
        ))}
        <Candles />
      </Row>
      <p className="no-limit">
        No presets, so no ceiling: what we can build is <em>unlimited</em>. If you can describe it, we can build it.
      </p>
    </>
  );
}
