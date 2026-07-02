import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
} from 'remotion';

// ── font injection ──────────────────────────────────────────────
(() => {
  if (typeof document === 'undefined') return;
  if (document.getElementById('mp3-fonts')) return;
  const l = document.createElement('link');
  l.id = 'mp3-fonts';
  l.rel = 'stylesheet';
  l.href =
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=IBM+Plex+Sans:wght@300;400;500;600;700&display=swap';
  document.head.appendChild(l);
})();

// ── palette ──────────────────────────────────────────────────────
const BG   = '#0a0c0f';
const CARD = '#0f1218';
const LINE = '#1a2030';
const WHT  = '#e8edf2';
const GRY  = '#8899aa';
const DIM  = '#4a5568';
const COR  = '#c8441a';
const BLU  = '#378ADD';
const GRN  = '#00e5a0';
const AMB  = '#e8a020';
const CYN  = '#1ac8c4';

const MONO = "'IBM Plex Mono', monospace";
const SANS = "'IBM Plex Sans', system-ui, sans-serif";

// ── helpers ──────────────────────────────────────────────────────
const ci = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

function fu(frame: number, delay: number, dur = 16): React.CSSProperties {
  const f = frame - delay;
  return {
    opacity: ci(f, 0, dur),
    transform: `translateY(${ci(f, 0, dur, 24, 0)}px)`,
  };
}

// ── shared atoms ─────────────────────────────────────────────────
const Pill: React.FC<{ text: string; color?: string }> = ({ text, color = BLU }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center',
    background: `${color}18`, border: `1.5px solid ${color}`,
    borderRadius: 8, padding: '10px 24px',
  }}>
    <span style={{ fontFamily: MONO, fontSize: 26, letterSpacing: '0.1em', color, textTransform: 'uppercase' as const }}>
      {text}
    </span>
  </div>
);

const TakeCard: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = COR }) => (
  <div style={{ background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${color}`, borderRadius: 14, padding: '24px 28px' }}>
    <div style={{ fontFamily: SANS, fontSize: 32, color: GRY, lineHeight: 1.6 }}>{children}</div>
  </div>
);

const ProgressBar: React.FC<{ frame: number; total: number }> = ({ frame, total }) => (
  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, zIndex: 200, background: 'rgba(255,255,255,0.06)' }}>
    <div style={{ height: '100%', width: `${(frame / (total - 1)) * 100}%`, background: `linear-gradient(90deg, ${COR}, ${BLU})`, borderRadius: '0 2px 2px 0' }} />
  </div>
);

const HBar: React.FC<{ label: string; sub: string; pct: number; display: string; color: string; frame: number; delay: number; maxW: number }> =
  ({ label, sub, pct, display, color, frame, delay, maxW }) => {
    const barW = ci(frame, delay, delay + 40, 0, pct * maxW);
    return (
      <div style={{ ...fu(frame, delay), marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
          <div>
            <span style={{ fontFamily: SANS, fontSize: 34, color: WHT, fontWeight: 600 }}>{label}</span>
            {sub && <span style={{ fontFamily: MONO, fontSize: 22, color: DIM, marginLeft: 14 }}>{sub}</span>}
          </div>
          <span style={{ fontFamily: MONO, fontSize: 36, color, fontWeight: 700, marginLeft: 16 }}>{display}</span>
        </div>
        <div style={{ height: 14, background: `${color}20`, borderRadius: 7, overflow: 'hidden' }}>
          <div style={{ width: barW, height: '100%', background: `linear-gradient(90deg, ${color}, ${color}cc)`, borderRadius: 7 }} />
        </div>
      </div>
    );
  };

// ── Scene 1: Hook (0–179) ─────────────────────────────────────────
// Red Nasdaq candles crash, then three Indian stock tiles snap in.
const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  // 8 candles; first they grow, then crash downward
  const candles = [
    { x: 32,  riseH: 62,  crashH: 30  },
    { x: 112, riseH: 88,  crashH: 48  },
    { x: 192, riseH: 54,  crashH: 60  },
    { x: 272, riseH: 100, crashH: 90  },
    { x: 352, riseH: 46,  crashH: 130 },
    { x: 432, riseH: 76,  crashH: 168 },
    { x: 512, riseH: 40,  crashH: 210 },
    { x: 592, riseH: 110, crashH: 254 },
  ];

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 60% 20%, ${COR}14, transparent 50%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="MARKET PULSE · 22 JUN 2026" color={COR} />
      </div>
      <div style={{ width: lineW, height: 4, background: COR, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.08, letterSpacing: '-0.02em' }}>
          US tech cracked overnight —<br />
          <span style={{ color: GRN }}>India has three stock sparks.</span>
        </div>
      </div>

      {/* Nasdaq crash chart */}
      <div style={{ padding: '22px 80px 0', ...fu(f, 8) }}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.08em', marginBottom: 8 }}>NASDAQ OVERNIGHT</div>
        <svg viewBox="0 0 750 240" width="100%" height="210" style={{ overflow: 'visible' }}>
          <line x1="0" y1="214" x2="750" y2="214" stroke={LINE} strokeWidth={2} />
          {[60, 120, 180].map((y) => (
            <line key={y} x1="0" y1={214 - y} x2="750" y2={214 - y} stroke={LINE} strokeWidth={1} strokeDasharray="6 6" />
          ))}
          {candles.map((c, i) => {
            const growP  = ci(f, i * 3, 24 + i * 3);
            const crashP = ci(f, 36 + i * 4, 72 + i * 4);
            const h = (c.riseH + c.crashH * crashP) * growP;
            const color = crashP > 0.1 ? COR : `${COR}55`;
            const by = 214 - h;
            return (
              <g key={i}>
                <defs>
                  <linearGradient id={`cg${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} />
                    <stop offset="100%" stopColor={`${color}66`} />
                  </linearGradient>
                </defs>
                <line x1={c.x + 30} y1={by - 18 * growP} x2={c.x + 30} y2={by + h + 12 * growP} stroke={color} strokeWidth={4} />
                <rect x={c.x} y={by} width={58} height={Math.max(h, 2)} rx={4} fill={`url(#cg${i})`} opacity={0.88} />
              </g>
            );
          })}
          <text x="698" y="155" fill={COR} fontSize="52" fontFamily={MONO} fontWeight="700" opacity={ci(f, 68, 84)}>↓</text>
        </svg>
      </div>

      {/* Three stock tiles snap in staggered */}
      <div style={{ padding: '18px 80px 0', display: 'flex', gap: 20 }}>
        {[
          { symbol: 'BEL',    label: 'Bharat Electronics', detail: '₹1,081 Cr defence orders', color: GRN },
          { symbol: 'CANFIN', label: 'Can Fin Homes',       detail: '₹2.70L RBI penalty',       color: AMB },
          { symbol: 'HZINC',  label: 'Hindustan Zinc',      detail: 'H₂ cleaner mining pilot',  color: CYN },
        ].map((tile, i) => (
          <div key={tile.symbol} style={{
            ...fu(f, 80 + i * 14), flex: 1,
            background: CARD, border: `1px solid ${LINE}`,
            borderLeft: `4px solid ${tile.color}`, borderRadius: 14, padding: '20px 22px',
          }}>
            <div style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, color: WHT }}>{tile.symbol}</div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: GRY, marginTop: 4 }}>{tile.label}</div>
            <div style={{ fontFamily: SANS, fontSize: 26, color: tile.color, marginTop: 10, fontWeight: 600 }}>{tile.detail}</div>
          </div>
        ))}
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 2: BEL Defence Order (180–359) ─────────────────────────
// Blueprint grid fills, then a bold ₹1,081 Cr order stamp scales in.
const SceneBEL: React.FC = () => {
  const f = useCurrentFrame();
  const lineW  = ci(f, 4, 32, 0, 180);
  const stampS = ci(f, 28, 52, 0.5, 1);
  const stampO = ci(f, 28, 50);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      {/* Blueprint grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(${BLU}12 1px, transparent 1px), linear-gradient(90deg, ${BLU}12 1px, transparent 1px)`,
        backgroundSize: '60px 60px', opacity: ci(f, 0, 30, 0, 0.6),
      }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 30% 60%, ${BLU}16, transparent 50%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="BEL · DEFENCE ORDER WIN" color={BLU} />
      </div>
      <div style={{ width: lineW, height: 4, background: BLU, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '24px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Bharat Electronics bags<br />a fresh order win
        </div>
      </div>
      <div style={{ padding: '14px 80px 0', ...fu(f, 22) }}>
        <div style={{ fontFamily: SANS, fontSize: 34, color: GRY, lineHeight: 1.5 }}>
          New defence contracts confirmed · Blueprint turns to live order flow
        </div>
      </div>

      {/* Order stamp — scales in from centre-left */}
      <div style={{ padding: '28px 80px 0', opacity: stampO, transform: `scale(${stampS})`, transformOrigin: 'left center' }}>
        <div style={{
          display: 'inline-flex', flexDirection: 'column',
          background: `${BLU}14`, border: `3px solid ${BLU}`, borderRadius: 18, padding: '28px 44px', gap: 6,
        }}>
          <div style={{ fontFamily: MONO, fontSize: 26, color: BLU, letterSpacing: '0.1em' }}>FRESH ORDER STAMP</div>
          <div style={{ fontFamily: MONO, fontSize: 96, fontWeight: 700, color: WHT, letterSpacing: '-0.04em', lineHeight: 1 }}>
            ₹1,081 <span style={{ fontSize: 54, color: BLU }}>Cr</span>
          </div>
          <div style={{ fontFamily: SANS, fontSize: 30, color: GRY }}>Fresh defence orders · positive tape signal</div>
        </div>
      </div>

      {/* Momentum bars animate after stamp */}
      <div style={{ padding: '30px 80px 0' }}>
        <HBar label="Order momentum" sub="" pct={0.85} display="STRONG" color={GRN} frame={f} delay={62} maxW={820} />
        <HBar label="Sector tailwind" sub="Defence capex cycle" pct={0.72} display="ACTIVE" color={BLU} frame={f} delay={78} maxW={820} />
      </div>

      <div style={{ padding: '20px 80px 0', ...fu(f, 110) }}>
        <TakeCard color={BLU}>
          BEL is in the headline zone today.{' '}
          <span style={{ color: WHT }}>Watch the order book for follow-through momentum.</span>
        </TakeCard>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 3: Can Fin Homes (360–539) ─────────────────────────────
// RBI warning flash pulses; penalty amount stamps in bold.
const SceneCanFin: React.FC = () => {
  const f = useCurrentFrame();
  const lineW  = ci(f, 4, 32, 0, 180);
  const warnO  = ci(f, 10, 26);
  const pulse  = 0.45 + Math.abs(Math.sin(f * 0.12)) * 0.55;
  const borderOp = f < 26 ? ci(f, 10, 26) : pulse;

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 30%, ${AMB}18, transparent 42%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="CAN FIN HOMES · RBI PENALTY" color={AMB} />
      </div>
      <div style={{ width: lineW, height: 4, background: AMB, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '24px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          RBI compliance penalty<br />hits the tape
        </div>
      </div>

      {/* Pulsing warning block */}
      <div style={{ margin: '22px 80px 0', background: `${AMB}0e`, border: `2.5px solid ${AMB}`, borderRadius: 18, padding: '28px 36px', opacity: warnO * borderOp }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: AMB, letterSpacing: '0.1em' }}>⚠  RBI WARNING FLASH</div>
        <div style={{ fontFamily: MONO, fontSize: 96, fontWeight: 700, color: WHT, lineHeight: 1, marginTop: 10, letterSpacing: '-0.04em' }}>
          ₹2.70 lakh
        </div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: GRY, marginTop: 8 }}>
          Fair Practices Code lapses · regulatory compliance failure
        </div>
      </div>

      <div style={{ padding: '22px 80px 0', display: 'flex', gap: 20 }}>
        {[
          { label: 'PENALTY SIZE',     val: 'Small',      sub: 'Headline risk > actual P&L hit',  color: AMB },
          { label: 'SENTIMENT IMPACT', val: 'Watch',      sub: 'Near-term pressure possible',      color: COR },
          { label: 'STRUCTURAL VIEW',  val: 'Contained',  sub: 'Not a fundamental story shift',    color: BLU },
        ].map((card, i) => (
          <div key={card.label} style={{
            ...fu(f, 62 + i * 14), flex: 1,
            background: CARD, border: `1px solid ${LINE}`, borderTop: `3px solid ${card.color}`,
            borderRadius: 14, padding: '20px 22px',
          }}>
            <div style={{ fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: '0.06em' }}>{card.label}</div>
            <div style={{ fontFamily: MONO, fontSize: 38, fontWeight: 700, color: card.color, marginTop: 8 }}>{card.val}</div>
            <div style={{ fontFamily: SANS, fontSize: 24, color: GRY, marginTop: 6 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '22px 80px 0', ...fu(f, 112) }}>
        <TakeCard color={AMB}>
          The penalty is small in size but big on signal.{' '}
          <span style={{ color: WHT }}>Risk is sentiment-driven, not balance-sheet-driven.</span>
        </TakeCard>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 4: Hindustan Zinc (540–719) ────────────────────────────
// H₂ bubbles rise through mine strata layers in SVG.
const SceneZinc: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  const bubbles = [
    { cx: 90,  size: 20, delay: 0,  label: true  },
    { cx: 180, size: 15, delay: 14, label: false },
    { cx: 290, size: 24, delay: 6,  label: true  },
    { cx: 390, size: 16, delay: 28, label: false },
    { cx: 140, size: 18, delay: 40, label: false },
    { cx: 340, size: 22, delay: 22, label: true  },
    { cx: 240, size: 12, delay: 52, label: false },
    { cx: 450, size: 20, delay: 10, label: false },
  ];

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 40% 60%, ${CYN}16, transparent 44%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="HINDUSTAN ZINC · CLEANER MINING" color={CYN} />
      </div>
      <div style={{ width: lineW, height: 4, background: CYN, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '24px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Hydrogen enters the mine —<br />
          <span style={{ color: CYN }}>cleaner operations in test phase</span>
        </div>
      </div>

      {/* Underground mine + rising bubbles */}
      <div style={{ padding: '16px 80px 0', ...fu(f, 8) }}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.08em', marginBottom: 8 }}>UNDERGROUND H₂ INJECTION — SIMULATION</div>
        <svg viewBox="0 0 560 260" width="100%" height="240" style={{ overflow: 'hidden', borderRadius: 14, background: `${CYN}06` }}>
          {/* Strata lines */}
          {[65, 130, 195].map((y, i) => (
            <g key={i}>
              <line x1="0" y1={y} x2="560" y2={y} stroke={`${CYN}22`} strokeWidth={2} strokeDasharray="14 8" />
              <text x="10" y={y - 6} fontSize="16" fill={DIM} fontFamily={MONO}>LAYER {i + 1}</text>
            </g>
          ))}
          {/* Mine shaft */}
          <rect x="250" y="0" width="50" height="260" fill={`${BLU}12`} />
          <text x="275" y="250" textAnchor="middle" fontSize="16" fill={DIM} fontFamily={MONO}>SHAFT</text>
          {/* Floor */}
          <line x1="0" y1="240" x2="560" y2="240" stroke={`${CYN}30`} strokeWidth={3} />
          <text x="280" y="257" textAnchor="middle" fontSize="16" fill={DIM} fontFamily={MONO}>MINE FLOOR</text>

          {/* Rising H₂ bubbles */}
          {bubbles.map((b, i) => {
            const lf    = Math.max(f - b.delay, 0);
            const rise  = ci(lf, 0, 110);
            const cy    = 230 - rise * 244;
            const fadeO = ci(lf, 0, 18) * (1 - ci(lf, 92, 110));
            return (
              <g key={i}>
                <circle cx={b.cx} cy={cy} r={b.size} fill="none" stroke={CYN} strokeWidth={2.5} opacity={fadeO} />
                {b.label && (
                  <text x={b.cx} y={cy + 6} textAnchor="middle" fontSize={b.size * 0.95} fill={CYN} fontFamily={MONO} fontWeight="700" opacity={fadeO * 0.85}>
                    H₂
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ padding: '18px 80px 0', display: 'flex', gap: 20 }}>
        {[
          { label: 'INITIATIVE', val: 'H₂ Pilot',   sub: 'Hydrogen injection underway',     color: CYN },
          { label: 'ANGLE',      val: 'ESG+',        sub: 'Cleaner ops = longer narrative',  color: GRN },
          { label: 'TRADE LENS', val: 'Long-term',   sub: 'Not just a one-day tape event',   color: BLU },
        ].map((card, i) => (
          <div key={card.label} style={{
            ...fu(f, 82 + i * 14), flex: 1,
            background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${card.color}`,
            borderRadius: 14, padding: '20px 22px',
          }}>
            <div style={{ fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: '0.06em' }}>{card.label}</div>
            <div style={{ fontFamily: MONO, fontSize: 38, fontWeight: 700, color: card.color, marginTop: 8 }}>{card.val}</div>
            <div style={{ fontFamily: SANS, fontSize: 24, color: GRY, marginTop: 6 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 5: Nifty Range Box (720–869) ───────────────────────────
// Price line draws itself left-to-right inside a dashed range box.
const SceneNifty: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  const PATH_LEN = 760;
  const drawn    = ci(f, 18, 90, PATH_LEN, 0);

  const pts = [
    [46,180], [90,168], [134,182], [178,159], [222,173],
    [266,164], [310,176], [354,156], [398,170], [442,162],
    [486,174], [530,158], [574,167], [618,172], [662,160],
    [706,170], [750,163], [794,174],
  ].map(([x, y]) => `${x},${y}`).join(' ');

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 40%, ${BLU}12, transparent 48%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="NIFTY · EXPIRY WEEK RANGE" color={BLU} />
      </div>
      <div style={{ width: lineW, height: 4, background: BLU, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '24px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Index stuck in<br />a tight range
        </div>
      </div>
      <div style={{ padding: '14px 80px 0', ...fu(f, 22) }}>
        <div style={{ fontFamily: SANS, fontSize: 34, color: GRY, lineHeight: 1.5 }}>
          Expiry-week nerves · US tech overhang · stock-specific moves win
        </div>
      </div>

      {/* Range chart — price line draws in */}
      <div style={{ padding: '16px 80px 0', ...fu(f, 8) }}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.08em', marginBottom: 8 }}>NIFTY INTRADAY — RANGE BOX SIMULATION</div>
        <svg viewBox="0 0 840 260" width="100%" height="240" style={{ overflow: 'visible' }}>
          {[80, 140, 200].map((y) => (
            <line key={y} x1="30" y1={y} x2="840" y2={y} stroke={LINE} strokeWidth={1} />
          ))}
          {/* Range box */}
          <rect x="36" y="148" width="790" height="52" rx={6}
            fill={`${BLU}08`} stroke={BLU} strokeWidth={2} strokeDasharray="12 6"
            opacity={ci(f, 6, 24)} />
          <text x="42" y="143" fill={BLU} fontSize="20" fontFamily={MONO} opacity={ci(f, 10, 26)}>RESISTANCE</text>
          <text x="42" y="220" fill={BLU} fontSize="20" fontFamily={MONO} opacity={ci(f, 10, 26)}>SUPPORT</text>
          {/* Price line draws in using strokeDashoffset */}
          <polyline fill="none" points={pts} stroke={GRN} strokeWidth={5}
            strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={PATH_LEN} strokeDashoffset={drawn} />
          {/* Candle body dots */}
          {[[90,168],[178,159],[266,164],[354,156],[442,162],[530,158],[618,172],[706,170]].map(([x, y], i) => (
            <rect key={i} x={x - 8} y={y - 11} width={16} height={22} rx={2}
              fill={i % 2 === 0 ? GRN : COR} opacity={ci(f, 50 + i * 4, 66 + i * 4) * 0.6} />
          ))}
        </svg>
      </div>

      <div style={{ padding: '16px 80px 0', display: 'flex', gap: 20 }}>
        {[
          { label: 'INDEX BIAS',    val: 'Sideways',    color: BLU },
          { label: 'EXPIRY EFFECT', val: 'Choppy',      color: AMB },
          { label: 'STRATEGY',      val: 'Stock picks', color: GRN },
        ].map((c, i) => (
          <div key={c.label} style={{
            ...fu(f, 92 + i * 12), flex: 1,
            background: CARD, border: `1px solid ${LINE}`, borderRadius: 14, padding: '18px 22px',
          }}>
            <div style={{ fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: '0.06em' }}>{c.label}</div>
            <div style={{ fontFamily: MONO, fontSize: 38, fontWeight: 700, color: c.color, marginTop: 8 }}>{c.val}</div>
          </div>
        ))}
      </div>

      <ProgressBar frame={f} total={150} />
    </AbsoluteFill>
  );
};

// ── Scene 6: Final Punch Card (870–1049) ─────────────────────────
// Headline punches in big, three recap chips appear, closing voiceover card.
const SceneFinal: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 280);
  const bigO  = ci(f, 18, 44);
  const bigY  = ci(f, 18, 44, 36, 0);

  return (
    <AbsoluteFill style={{ background: BG, padding: '80px', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, ${COR}16, transparent 48%), radial-gradient(ellipse at 80% 80%, ${BLU}10, transparent 36%)`, pointerEvents: 'none' }} />

      <div style={{ ...fu(f, 0), marginBottom: 20 }}>
        <Pill text="FINAL TAKE" color={COR} />
      </div>
      <div style={{ width: lineW, height: 4, background: `linear-gradient(90deg, ${COR}, ${BLU})`, borderRadius: 2, marginBottom: 32 }} />

      {/* Punch line */}
      <div style={{ opacity: bigO, transform: `translateY(${bigY}px)`, marginBottom: 36 }}>
        <div style={{ fontFamily: SANS, fontSize: 88, fontWeight: 800, color: WHT, lineHeight: 1.0, letterSpacing: '-0.03em' }}>
          Stock-pickers'<br />day.
        </div>
        <div style={{ fontFamily: SANS, fontSize: 52, fontWeight: 500, color: GRY, lineHeight: 1.2, marginTop: 12, letterSpacing: '-0.02em' }}>
          Not index-chasing day.
        </div>
      </div>

      {/* Three recap chips */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 36 }}>
        {[
          { symbol: 'BEL',    detail: '₹1,081 Cr orders',   color: GRN },
          { symbol: 'CANFIN', detail: '₹2.70L RBI penalty', color: AMB },
          { symbol: 'HZINC',  detail: 'H₂ mining pilot',    color: CYN },
        ].map((chip, i) => (
          <div key={chip.symbol} style={{
            ...fu(f, 58 + i * 14), flex: 1,
            background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${chip.color}`,
            borderRadius: 14, padding: '18px 22px',
          }}>
            <div style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, color: WHT }}>{chip.symbol}</div>
            <div style={{ fontFamily: SANS, fontSize: 24, color: chip.color, marginTop: 6 }}>{chip.detail}</div>
          </div>
        ))}
      </div>

      <div style={{ ...fu(f, 100) }}>
        <TakeCard color={COR}>
          Watch the headlines, watch the levels, and{' '}
          <span style={{ color: WHT }}>trade the names that actually move.</span>
        </TakeCard>
      </div>
      <div style={{ ...fu(f, 132), marginTop: 30 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, color: DIM, letterSpacing: '0.1em' }}>
          22 JUN 2026 · PERIVIS MARKET INTELLIGENCE
        </div>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Root composition (1050 frames = 35 s @ 30 fps) ───────────────
export const Comp3: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Sequence from={0}   durationInFrames={180}><SceneHook   /></Sequence>
    <Sequence from={180} durationInFrames={180}><SceneBEL    /></Sequence>
    <Sequence from={360} durationInFrames={180}><SceneCanFin /></Sequence>
    <Sequence from={540} durationInFrames={180}><SceneZinc   /></Sequence>
    <Sequence from={720} durationInFrames={150}><SceneNifty  /></Sequence>
    <Sequence from={870} durationInFrames={180}><SceneFinal  /></Sequence>
  </AbsoluteFill>
);
