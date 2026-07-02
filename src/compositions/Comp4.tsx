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
  if (document.getElementById('mp4-fonts')) return;
  const l = document.createElement('link');
  l.id = 'mp4-fonts';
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
const PUR  = '#a855f7';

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
    <div style={{ height: '100%', width: `${(frame / (total - 1)) * 100}%`, background: `linear-gradient(90deg, ${GRN}, ${BLU})`, borderRadius: '0 2px 2px 0' }} />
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
// Split screen: FII buying arrow on left, ORDER ALERT cards snap in on right.
const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const lineW   = ci(f, 4, 32, 0, 180);
  // FII arrow grows upward
  const arrowH  = ci(f, 12, 56, 0, 320);
  const arrowO  = ci(f, 12, 28);
  // Alert pulse (continuous after entry)
  const alertOp = f > 30 ? 0.55 + Math.abs(Math.sin(f * 0.14)) * 0.45 : ci(f, 20, 36);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 25% 50%, ${GRN}14, transparent 40%), radial-gradient(ellipse at 75% 30%, ${COR}12, transparent 40%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="MARKET PULSE · ORDERS & FLOWS" color={GRN} />
      </div>
      <div style={{ width: lineW, height: 4, background: GRN, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.08, letterSpacing: '-0.02em' }}>
          FIIs are buying —<br />
          <span style={{ color: COR }}>real fireworks are in the orders.</span>
        </div>
      </div>

      {/* Split screen */}
      <div style={{ padding: '22px 80px 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, flex: 1 }}>
        {/* FII flow panel */}
        <div style={{ background: CARD, border: `1px solid ${LINE}`, borderTop: `3px solid ${GRN}`, borderRadius: 14, padding: 26, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 80%, ${GRN}10, transparent 40%)` }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.08em' }}>FII NET BUY · FRIDAY</div>
            <div style={{ fontFamily: MONO, fontSize: 72, fontWeight: 700, color: GRN, lineHeight: 1, marginTop: 12, letterSpacing: '-0.04em' }}>
              ₹4,859 <span style={{ fontSize: 38, color: `${GRN}99` }}>Cr</span>
            </div>
          </div>
          {/* Animated upward arrow */}
          <div style={{ position: 'absolute', right: 26, bottom: 20, opacity: arrowO }}>
            <svg viewBox="0 0 80 380" width="80" height={arrowH} style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="arrowGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor={`${GRN}00`} />
                  <stop offset="60%" stopColor={`${GRN}88`} />
                  <stop offset="100%" stopColor={GRN} />
                </linearGradient>
              </defs>
              <line x1="40" y1="380" x2="40" y2="40" stroke="url(#arrowGrad)" strokeWidth="10" strokeLinecap="round" />
              <polygon points="40,0 10,52 70,52" fill={GRN} />
            </svg>
          </div>
          <div style={{ marginTop: 14, ...fu(f, 36) }}>
            <div style={{ fontFamily: SANS, fontSize: 26, color: GRY, lineHeight: 1.5 }}>
              Flows can help India open firm. But the real story is what's in the order books.
            </div>
          </div>
        </div>

        {/* ORDER ALERT panel */}
        <div style={{ background: CARD, border: `2px solid ${COR}`, borderRadius: 14, padding: 26, opacity: alertOp, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 20%, ${COR}14, transparent 38%)` }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 28, color: COR, letterSpacing: '0.16em', fontWeight: 700 }}>⚡ ORDER ALERT</div>
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { sym: 'BFL',   label: 'Bharat Forge',  val: '₹425 Cr',     color: BLU },
                { sym: 'RVNL',  label: 'Rail Vikas',    val: '₹2,977 Cr',   color: GRN },
                { sym: 'TMX',   label: 'Texmaco',       val: '₹253 Cr',     color: AMB },
                { sym: 'PWRM',  label: 'Power Mech',    val: '₹1,008.9 Cr', color: CYN },
                { sym: 'KOEL',  label: 'KOEL',          val: '192 MW',      color: PUR },
              ].map((row, i) => (
                <div key={row.sym} style={{ ...fu(f, 38 + i * 12), display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: `${row.color}10`, borderRadius: 8, borderLeft: `3px solid ${row.color}` }}>
                  <div>
                    <span style={{ fontFamily: MONO, fontSize: 26, color: WHT, fontWeight: 700 }}>{row.sym}</span>
                    <span style={{ fontFamily: SANS, fontSize: 22, color: GRY, marginLeft: 10 }}>{row.label}</span>
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 28, color: row.color, fontWeight: 700 }}>{row.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 2: Orders Stampede (180–359) ────────────────────────────
// All 5 company stamps land one-by-one with bold deal values scaling in.
const SceneOrders: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  const orders = [
    { sym: 'BHARAT FORGE', tag: 'DEFENCE', val: '₹425 Cr',     note: 'Defence contract win',              color: BLU,  delay: 12 },
    { sym: 'RVNL',         tag: 'RAIL',    val: '₹2,977 Cr',   note: 'Letter of Award secured',           color: GRN,  delay: 30 },
    { sym: 'TEXMACO',      tag: 'RAIL',    val: '₹253 Cr',     note: 'Rail order execution-backed',       color: AMB,  delay: 48 },
    { sym: 'POWER MECH',   tag: 'POWER',   val: '₹1,008.9 Cr', note: 'New project award',                 color: CYN,  delay: 66 },
    { sym: 'KOEL',         tag: 'POWER',   val: '192 MW',      note: 'Data-centre power deal',            color: PUR,  delay: 84 },
  ];

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 20%, ${GRN}10, transparent 40%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="ORDER BOARD · TODAY'S WINNERS" color={GRN} />
      </div>
      <div style={{ width: lineW, height: 4, background: GRN, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 10) }}>
        <div style={{ fontFamily: SANS, fontSize: 62, fontWeight: 700, color: WHT, lineHeight: 1.08 }}>
          Five order wins.<br />One trading day.
        </div>
      </div>

      <div style={{ padding: '22px 80px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {orders.map((o) => {
          const lf = f - o.delay;
          const scaleV = ci(lf, 0, 20, 0.82, 1);
          const opV    = ci(lf, 0, 16);
          return (
            <div key={o.sym} style={{
              display: 'flex', alignItems: 'center', gap: 22,
              background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${o.color}`,
              borderRadius: 14, padding: '18px 24px',
              opacity: opV, transform: `scale(${scaleV})`, transformOrigin: 'left center',
            }}>
              <div style={{ minWidth: 200 }}>
                <div style={{ fontFamily: MONO, fontSize: 14, color: o.color, letterSpacing: '0.14em' }}>{o.tag}</div>
                <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 700, color: WHT, marginTop: 4 }}>{o.sym}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontSize: 24, color: GRY }}>{o.note}</div>
              </div>
              <div style={{ fontFamily: MONO, fontSize: 44, fontWeight: 700, color: o.color, letterSpacing: '-0.03em', textAlign: 'right', minWidth: 240 }}>
                {o.val}
              </div>
            </div>
          );
        })}
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 3: Bharat Forge Defence (360–539) ───────────────────────
// Blueprint grid + bold ₹425 Cr defence stamp + SVG contract arc.
const SceneDefence: React.FC = () => {
  const f = useCurrentFrame();
  const lineW  = ci(f, 4, 32, 0, 180);
  const stampS = ci(f, 22, 46, 0.5, 1);
  const stampO = ci(f, 22, 42);

  // Arc for contract fill
  const ARC_R   = 140;
  const ARC_C   = 2 * Math.PI * ARC_R;
  const arcFill = ci(f, 30, 80, ARC_C, 0);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      {/* Blueprint grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${BLU}10 1px, transparent 1px), linear-gradient(90deg, ${BLU}10 1px, transparent 1px)`, backgroundSize: '60px 60px', opacity: ci(f, 0, 30, 0, 0.55) }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 30% 55%, ${BLU}18, transparent 44%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="BHARAT FORGE · DEFENCE CONTRACT" color={BLU} />
      </div>
      <div style={{ width: lineW, height: 4, background: BLU, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Bharat Forge bags<br />a fresh defence win
        </div>
      </div>

      <div style={{ padding: '22px 80px 0', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 24 }}>
        {/* Contract stamp */}
        <div style={{ opacity: stampO, transform: `scale(${stampS})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', background: `${BLU}14`, border: `3px solid ${BLU}`, borderRadius: 18, padding: '28px 40px', gap: 6 }}>
            <div style={{ fontFamily: MONO, fontSize: 24, color: BLU, letterSpacing: '0.1em' }}>DEFENCE CONTRACT STAMP</div>
            <div style={{ fontFamily: MONO, fontSize: 100, fontWeight: 700, color: WHT, lineHeight: 1, letterSpacing: '-0.04em' }}>
              ₹425 <span style={{ fontSize: 52, color: BLU }}>Cr</span>
            </div>
            <div style={{ fontFamily: SANS, fontSize: 28, color: GRY }}>New order · defence execution play</div>
          </div>
        </div>

        {/* Contract arc SVG */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <svg viewBox="0 0 320 320" width="280" height="280">
            {/* Track */}
            <circle cx="160" cy="160" r={ARC_R} fill="none" stroke={`${BLU}20`} strokeWidth={28} />
            {/* Fill */}
            <circle cx="160" cy="160" r={ARC_R} fill="none" stroke={BLU} strokeWidth={28}
              strokeDasharray={ARC_C} strokeDashoffset={arcFill}
              strokeLinecap="round" transform="rotate(-90 160 160)" />
            <text x="160" y="148" textAnchor="middle" fill={WHT} fontSize="38" fontFamily={MONO} fontWeight="700">
              ₹425
            </text>
            <text x="160" y="184" textAnchor="middle" fill={GRY} fontSize="24" fontFamily={MONO}>
              CRORE
            </text>
          </svg>
          <div style={{ ...fu(f, 60), textAlign: 'center' }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: DIM }}>DEAL STATUS</div>
            <div style={{ fontFamily: MONO, fontSize: 36, color: GRN, fontWeight: 700, marginTop: 6 }}>CONFIRMED ✓</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '22px 80px 0' }}>
        <HBar label="Defence order pipeline" sub="execution cycle" pct={0.78} display="STRONG" color={BLU} frame={f} delay={72} maxW={820} />
        <HBar label="Sector tailwind" sub="capex cycle intact" pct={0.88} display="ACTIVE" color={GRN} frame={f} delay={88} maxW={820} />
      </div>

      <div style={{ padding: '14px 80px 0', ...fu(f, 118) }}>
        <TakeCard color={BLU}>
          Bharat Forge is a defence + auto dual-play.{' '}
          <span style={{ color: WHT }}>Fresh contract keeps the execution story alive.</span>
        </TakeCard>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 4: Rail + Power Stack (540–719) ────────────────────────
// Stacked animated bars for RVNL, Texmaco, Power Mech, KOEL.
const SceneRailPower: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  const MAX_H = 300;
  const TOP   = 30;
  const MAX_V = 3000;
  const BW    = 120;
  const GAP   = 50;
  const SX    = 20;

  const bars = [
    { sym: 'RVNL',      val: 2977,   display: '₹2,977 Cr', color: GRN, note: 'LoA · Rail Vikas Nigam' },
    { sym: 'POWER MECH',val: 1009,   display: '₹1,008.9 Cr', color: CYN, note: 'Project award' },
    { sym: 'KOEL',      val: 600,    display: '192 MW',    color: PUR, note: 'Data-centre power' },
    { sym: 'TEXMACO',   val: 253,    display: '₹253 Cr',   color: AMB, note: 'Rail order' },
  ];
  const baseY = TOP + MAX_H;

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 65%, ${GRN}0e, transparent 44%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="RAIL · POWER · DATA CENTRE ORDERS" color={GRN} />
      </div>
      <div style={{ width: lineW, height: 4, background: GRN, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 10) }}>
        <div style={{ fontFamily: SANS, fontSize: 62, fontWeight: 700, color: WHT, lineHeight: 1.08 }}>
          Four more names<br />already in motion
        </div>
      </div>

      {/* SVG grouped bars */}
      <div style={{ flex: 1, padding: '14px 80px 0', minHeight: 0 }}>
        <svg style={{ width: '100%', height: '100%', overflow: 'visible' }} viewBox={`0 0 920 ${TOP + MAX_H + 100}`} preserveAspectRatio="xMidYMid meet">
          {[1000, 2000, 3000].map((v) => {
            const gy = baseY - (v / MAX_V) * MAX_H;
            return (
              <g key={v}>
                <line x1="0" y1={gy} x2="920" y2={gy} stroke={LINE} strokeWidth={1} />
                <text x="-6" y={gy + 6} textAnchor="end" fill={DIM} fontSize="18" fontFamily={MONO}>₹{v/1000}k</text>
              </g>
            );
          })}
          <line x1="0" y1={baseY} x2="920" y2={baseY} stroke={LINE} strokeWidth={2} />

          {bars.map((b, i) => {
            const bx = SX + i * (BW + GAP + 80);
            const h  = ci(f, 24 + i * 12, 64 + i * 12, 0, (b.val / MAX_V) * MAX_H);
            const vO = ci(f, 54 + i * 12, 70 + i * 12);
            const by = baseY - h;
            return (
              <g key={b.sym}>
                <defs>
                  <linearGradient id={`bar4_${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={b.color} />
                    <stop offset="100%" stopColor={`${b.color}44`} />
                  </linearGradient>
                </defs>
                <rect x={bx} y={by} width={BW} height={h} rx={6} fill={`url(#bar4_${i})`} />
                <text x={bx + BW / 2} y={by - 10} textAnchor="middle" fill={b.color} fontSize="22" fontFamily={MONO} fontWeight="700" opacity={vO}>
                  {b.display}
                </text>
                <text x={bx + BW / 2} y={baseY + 28} textAnchor="middle" fill={WHT} fontSize="22" fontFamily={MONO} fontWeight="600">
                  {b.sym}
                </text>
                <text x={bx + BW / 2} y={baseY + 52} textAnchor="middle" fill={DIM} fontSize="18" fontFamily={MONO}>
                  {b.note}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ padding: '12px 80px 30px', ...fu(f, 120) }}>
        <TakeCard color={GRN}>
          Defence, rail, and power names have the order flow.{' '}
          <span style={{ color: WHT }}>The index may chop — these won't wait for it.</span>
        </TakeCard>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Scene 5: US Inflation Cap (720–869) ───────────────────────────
// Inflation gauge with sweeping needle + capped index range box.
const SceneInflation: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  // Gauge needle: sweeps from 20° to 160° (left=cool, right=hot)
  // Needle settles at ~140° — "elevated" zone
  const NEEDLE_START = 20;
  const NEEDLE_END   = 140;
  const needleDeg    = ci(f, 10, 70, NEEDLE_START, NEEDLE_END);
  const radians      = (needleDeg - 90) * (Math.PI / 180);
  const R            = 130;
  const CX           = 200;
  const CY           = 200;
  const nx = CX + R * Math.cos(radians);
  const ny = CY + R * Math.sin(radians);

  // Price line for "capped" Nifty
  const PATH_LEN = 600;
  const capDrawn = ci(f, 22, 78, PATH_LEN, 0);
  const capPts = [
    [20,130],[90,125],[160,132],[230,128],[300,133],
    [370,127],[440,131],[510,129],[580,134],[650,128],
  ].map(([x, y]) => `${x},${y}`).join(' ');

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 70% 35%, ${AMB}14, transparent 42%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="US INFLATION RISK · INDEX CAP" color={AMB} />
      </div>
      <div style={{ width: lineW, height: 4, background: AMB, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 62, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Index stays capped<br />while US inflation looms
        </div>
      </div>

      <div style={{ padding: '20px 80px 0', display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 26 }}>
        {/* Gauge */}
        <div style={{ ...fu(f, 8), background: CARD, border: `1px solid ${LINE}`, borderRadius: 18, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.08em', marginBottom: 8 }}>US CPI PRESSURE</div>
          <svg viewBox="0 0 400 240" width="100%" height="220">
            {/* Gauge arc segments */}
            {[
              { start: 200, end: 240, color: `${GRN}aa`, label: 'LOW' },
              { start: 240, end: 280, color: `${AMB}aa`, label: 'MED' },
              { start: 280, end: 340, color: `${COR}aa`, label: 'HIGH' },
            ].map((seg, i) => {
              const r = 130;
              const toRad = (d: number) => (d - 90) * (Math.PI / 180);
              const x1 = CX + r * Math.cos(toRad(seg.start));
              const y1 = CY + r * Math.sin(toRad(seg.start));
              const x2 = CX + r * Math.cos(toRad(seg.end));
              const y2 = CY + r * Math.sin(toRad(seg.end));
              const largeArc = seg.end - seg.start > 180 ? 1 : 0;
              return (
                <g key={i}>
                  <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
                    fill="none" stroke={seg.color} strokeWidth={22} strokeLinecap="round"
                    opacity={ci(f, 4, 20)} />
                  <text x={CX + (r + 22) * Math.cos(toRad((seg.start + seg.end) / 2))}
                    y={CY + (r + 22) * Math.sin(toRad((seg.start + seg.end) / 2))}
                    textAnchor="middle" fill={seg.color} fontSize="18" fontFamily={MONO}>
                    {seg.label}
                  </text>
                </g>
              );
            })}
            {/* Needle */}
            <line x1={CX} y1={CY} x2={nx} y2={ny} stroke={WHT} strokeWidth={6} strokeLinecap="round" opacity={ci(f, 8, 24)} />
            <circle cx={CX} cy={CY} r={10} fill={AMB} opacity={ci(f, 8, 24)} />
            {/* Labels */}
            <text x={CX} y={CY + 38} textAnchor="middle" fill={AMB} fontSize="26" fontFamily={MONO} fontWeight="700" opacity={ci(f, 28, 44)}>ELEVATED</text>
          </svg>
        </div>

        {/* Capped Nifty range */}
        <div style={{ ...fu(f, 16), background: CARD, border: `1px solid ${LINE}`, borderRadius: 18, padding: 26 }}>
          <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.08em', marginBottom: 12 }}>NIFTY — CAPPED RANGE</div>
          <svg viewBox="0 0 680 200" width="100%" height="190" style={{ overflow: 'visible' }}>
            {/* Ceiling line */}
            <line x1="0" y1="80" x2="680" y2="80" stroke={AMB} strokeWidth={2} strokeDasharray="12 6" opacity={ci(f, 10, 24)} />
            <text x="690" y="85" fill={AMB} fontSize="18" fontFamily={MONO} opacity={ci(f, 10, 24)}>CAP</text>
            {/* Floor */}
            <line x1="0" y1="170" x2="680" y2="170" stroke={LINE} strokeWidth={2} />
            {/* Cap box fill */}
            <rect x="0" y="80" width="680" height="90" fill={`${AMB}06`} />
            {/* Price line draws in — flat/choppy */}
            <polyline fill="none" points={capPts} stroke={BLU} strokeWidth={5}
              strokeLinejoin="round" strokeLinecap="round"
              strokeDasharray={PATH_LEN} strokeDashoffset={capDrawn} />
          </svg>
          <div style={{ marginTop: 14, ...fu(f, 58) }}>
            <div style={{ fontFamily: SANS, fontSize: 26, color: GRY, lineHeight: 1.5 }}>
              Traders are waiting for US inflation cues before committing to a broader breakout.
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '18px 80px 0', ...fu(f, 98) }}>
        <TakeCard color={AMB}>
          Don't chase the index.{' '}
          <span style={{ color: WHT }}>The macro cap is real — but the micro order wins are too.</span>
        </TakeCard>
      </div>

      <ProgressBar frame={f} total={150} />
    </AbsoluteFill>
  );
};

// ── Scene 6: Final (870–1049) ─────────────────────────────────────
// Flat Nifty line above; five rising stock mini-charts below.
const SceneFinal: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 280);
  const bigO  = ci(f, 14, 38);
  const bigY  = ci(f, 14, 38, 32, 0);

  const PATH_NIFTY = 680;
  const niftyDrawn = ci(f, 10, 52, PATH_NIFTY, 0);
  const niftyPts   = [[20,60],[100,58],[190,62],[280,57],[370,61],[460,58],[550,63],[640,59],[720,62]].map(([x,y]) => `${x},${y}`).join(' ');

  const stocks = [
    { sym: 'BFL',  pts: [[0,90],[20,72],[40,60],[60,48],[80,38],[100,28]], color: BLU  },
    { sym: 'RVNL', pts: [[0,90],[20,78],[40,55],[60,44],[80,32],[100,18]], color: GRN  },
    { sym: 'PWRM', pts: [[0,90],[20,80],[40,62],[60,50],[80,40],[100,24]], color: CYN  },
    { sym: 'TMX',  pts: [[0,90],[20,82],[40,68],[60,58],[80,46],[100,36]], color: AMB  },
    { sym: 'KOEL', pts: [[0,90],[20,75],[40,58],[60,46],[80,34],[100,22]], color: PUR  },
  ];

  return (
    <AbsoluteFill style={{ background: BG, padding: '80px', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${GRN}12, transparent 44%), radial-gradient(ellipse at 80% 10%, ${BLU}10, transparent 34%)`, pointerEvents: 'none' }} />

      <div style={{ ...fu(f, 0), marginBottom: 18 }}>
        <Pill text="FINAL TAKE" color={GRN} />
      </div>
      <div style={{ width: lineW, height: 4, background: `linear-gradient(90deg, ${GRN}, ${BLU})`, borderRadius: 2, marginBottom: 28 }} />

      <div style={{ opacity: bigO, transform: `translateY(${bigY}px)`, marginBottom: 26 }}>
        <div style={{ fontFamily: SANS, fontSize: 76, fontWeight: 800, color: WHT, lineHeight: 1.0, letterSpacing: '-0.03em' }}>
          The market may be quiet —
        </div>
        <div style={{ fontFamily: SANS, fontSize: 76, fontWeight: 800, color: GRN, lineHeight: 1.0, letterSpacing: '-0.03em' }}>
          the winners aren't.
        </div>
      </div>

      {/* Nifty flat line */}
      <div style={{ ...fu(f, 36), marginBottom: 16 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: '0.08em', marginBottom: 6 }}>NIFTY — FLAT / RANGE BOUND</div>
        <svg viewBox="0 0 740 90" width="100%" height="80">
          <line x1="0" y1="80" x2="740" y2="80" stroke={LINE} strokeWidth={1} />
          <rect x="0" y="48" width="740" height="40" fill={`${AMB}06`} />
          <polyline fill="none" points={niftyPts} stroke={AMB} strokeWidth={4}
            strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={PATH_NIFTY} strokeDashoffset={niftyDrawn} />
          <text x="752" y="64" fill={AMB} fontSize="18" fontFamily={MONO}>INDEX</text>
        </svg>
      </div>

      {/* Rising stock mini-charts */}
      <div style={{ ...fu(f, 52), marginBottom: 28 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: '0.08em', marginBottom: 10 }}>ORDER-WIN STOCKS — RISING</div>
        <div style={{ display: 'flex', gap: 14 }}>
          {stocks.map((s, i) => {
            const PL  = 280;
            const drn = ci(f, 52 + i * 8, 90 + i * 8, PL, 0);
            const pts = s.pts.map(([x, y]) => `${x * 1.06},${y}`).join(' ');
            return (
              <div key={s.sym} style={{ flex: 1, background: CARD, border: `1px solid ${LINE}`, borderRadius: 12, padding: '12px 14px' }}>
                <div style={{ fontFamily: MONO, fontSize: 20, color: s.color, letterSpacing: '0.06em', marginBottom: 6 }}>{s.sym}</div>
                <svg viewBox="0 0 106 96" width="100%" height="64">
                  <line x1="0" y1="92" x2="106" y2="92" stroke={LINE} strokeWidth={1} />
                  <polyline fill="none" points={pts} stroke={s.color} strokeWidth={4}
                    strokeLinejoin="round" strokeLinecap="round"
                    strokeDasharray={PL} strokeDashoffset={drn} />
                </svg>
                <div style={{ fontFamily: SANS, fontSize: 18, color: s.color, marginTop: 4 }}>↑ Moving</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ ...fu(f, 110) }}>
        <TakeCard color={GRN}>
          Watch the headlines, watch the levels —{' '}
          <span style={{ color: WHT }}>and trade the names that actually move.</span>
        </TakeCard>
      </div>
      <div style={{ ...fu(f, 140), marginTop: 24 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, color: DIM, letterSpacing: '0.1em' }}>23 JUN 2026 · PERIVIS MARKET INTELLIGENCE</div>
      </div>

      <ProgressBar frame={f} total={180} />
    </AbsoluteFill>
  );
};

// ── Root composition (1050 frames = 35s @ 30fps) ─────────────────
export const Comp4: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Sequence from={0}   durationInFrames={180}><SceneHook      /></Sequence>
    <Sequence from={180} durationInFrames={180}><SceneOrders    /></Sequence>
    <Sequence from={360} durationInFrames={180}><SceneDefence   /></Sequence>
    <Sequence from={540} durationInFrames={180}><SceneRailPower /></Sequence>
    <Sequence from={720} durationInFrames={150}><SceneInflation /></Sequence>
    <Sequence from={870} durationInFrames={180}><SceneFinal     /></Sequence>
  </AbsoluteFill>
);
