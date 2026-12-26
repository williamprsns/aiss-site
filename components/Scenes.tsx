/** The coffee order nobody notices until the third look. */
export function Cup() {
  return (
    <svg className="cup" viewBox="0 0 200 290" role="img" aria-label="A paper coffee cup. Pencilled on the side: nimble, no sugar, done before it's cold.">
      <defs>
        <linearGradient id="cup-side" x1="0" x2="1">
          <stop offset="0" stopColor="#b9b1a3" />
          <stop offset=".22" stopColor="#f4efe6" />
          <stop offset=".62" stopColor="#efe8dc" />
          <stop offset="1" stopColor="#8f897f" />
        </linearGradient>
        <linearGradient id="cup-lid" x1="0" x2="1">
          <stop offset="0" stopColor="#0d1a2c" />
          <stop offset=".3" stopColor="#30496b" />
          <stop offset="1" stopColor="#0a1424" />
        </linearGradient>
      </defs>
      <g className="steam">
        <path d="M84 40 C 70 18, 98 4, 84 -22" />
        <path d="M104 40 C 120 14, 92 0, 108 -28" />
        <path d="M122 42 C 112 22, 134 8, 122 -14" />
      </g>
      <path d="M22 78 L178 78 L158 276 Q157 284 148 285 Q100 291 52 285 Q43 284 42 276Z" fill="url(#cup-side)" />
      <path d="M42 276 Q100 288 158 276 L157 281 Q152 286 148 285 Q100 291 52 285 Q45 284 42 276Z" fill="#7d776d" opacity=".5" />
      <path d="M28 46 Q100 36 172 46 L176 62 Q100 74 24 62Z" fill="url(#cup-lid)" />
      <path d="M16 62 Q100 50 184 62 L184 74 Q183 80 176 82 Q100 92 24 82 Q17 80 16 74Z" fill="url(#cup-lid)" />
      <path d="M18 64 Q100 53 182 64" fill="none" stroke="#5b7597" strokeWidth="1.5" opacity=".7" />
      <g transform="rotate(-5 100 170)" className="cup-hand">
        <text x="54" y="126">nimble,</text>
        <text x="54" y="150">no sugar,</text>
        <text x="54" y="174">done before</text>
        <text x="54" y="198">it&rsquo;s cold</text>
      </g>
      <path d="M100 222 L111 235 L100 248 L89 235Z" fill="#5fbf95" />
    </svg>
  );
}

const COLS = 10;
const ROWS = 3;
const W = 160;
const H = 190;
const LIT = { c: 5, r: 1 };

/** An office after hours. One light on, one note on the glass. */
export function Dusk() {
  const panes = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (c === LIT.c && r === LIT.r) continue;
      const k = (c * 7 + r * 13) % 5;
      panes.push(
        <g key={`${r}-${c}`} transform={`translate(${c * W + 8} ${r * H + 8})`}>
          <rect width={W - 16} height={H - 26} fill={["#101f35", "#122440", "#0f1c30", "#15294a", "#11213a"][k]} />
          <path d={`M${20 + k * 14} 0 L${62 + k * 14} 0 L${10 + k * 8} ${H - 26} L${-32 + k * 8 < 0 ? 0 : k * 8} ${H - 26}Z`} fill="#7fa3d0" opacity={0.035 + k * 0.012} />
          {k === 2 && <rect width={W - 16} height={46 + r * 18} fill="#0b1626" opacity=".7" />}
        </g>,
      );
    }
  const x = LIT.c * W + 8;
  const y = LIT.r * H + 8;
  return (
    <section className="dusk" aria-label="After hours">
      <svg viewBox="0 0 1600 570" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An office building at dusk with one window lit. A note stuck to the glass reads: done by morning? It has been ticked.">
        <defs>
          <radialGradient id="room" cx=".5" cy=".3" r=".9">
            <stop offset="0" stopColor="#fff3d8" />
            <stop offset=".6" stopColor="#f0d6a4" />
            <stop offset="1" stopColor="#b98f58" />
          </radialGradient>
          <radialGradient id="spill">
            <stop offset="0" stopColor="#f6dba6" stopOpacity=".34" />
            <stop offset="1" stopColor="#f6dba6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fall" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1524" />
            <stop offset=".3" stopColor="#0b1524" stopOpacity="0" />
            <stop offset=".75" stopColor="#0b1524" stopOpacity="0" />
            <stop offset="1" stopColor="#0b1524" />
          </linearGradient>
        </defs>
        <rect width="1600" height="570" fill="#0a1423" />
        {panes}
        <g className="glow">
          <rect x={x} y={y} width={W - 16} height={H - 26} fill="url(#room)" />
          <ellipse cx={x + 72} cy={y + 82} rx="330" ry="250" fill="url(#spill)" />
        </g>
        <g transform={`translate(${x} ${y})`} fill="#3a3024">
          <rect x="0" y="136" width="144" height="7" />
          <path d="M112 136 L112 104 L126 86 L122 82 L106 102 L106 136Z" />
          <path d="M116 74 L138 88 L126 100 L108 84Z" />
          <rect x="70" y="114" width="26" height="22" rx="2" opacity=".85" />
        </g>
        <g transform={`translate(${x + 8} ${y + 10}) rotate(-4)`}>
          <path d="M2 4 L92 4 L92 88 L2 88Z" fill="#000" opacity=".22" />
          <path d="M0 0 L90 0 L90 78 Q86 84 78 84 L0 84Z" fill="#fffaf0" />
          <text className="note-hand" x="10" y="27">done by</text>
          <text className="note-hand" x="10" y="51">morning?</text>
          <path d="M34 64 L43 73 L62 56" fill="none" stroke="#1f8a5f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <rect width="1600" height="570" fill="url(#fall)" />
      </svg>
    </section>
  );
}
