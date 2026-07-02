import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from 'remotion';

// ── font injection ──────────────────────────────────────────────
(() => {
  if (typeof document === 'undefined') return;
  if (document.getElementById('perivis-fonts-pf')) return;
  const l = document.createElement('link');
  l.id = 'perivis-fonts-pf';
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
const SLATE = '#2a4060';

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

// ── Shared atoms ─────────────────────────────────────────────────
const Pill: React.FC<{ text: string; color?: string }> = ({
  text,
  color = BLU,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      background: `${color}18`,
      border: `1.5px solid ${color}`,
      borderRadius: 8,
      padding: '10px 24px',
    }}
  >
    <span
      style={{
        fontFamily: MONO,
        fontSize: 26,
        letterSpacing: '0.1em',
        color,
        textTransform: 'uppercase' as const,
      }}
    >
      {text}
    </span>
  </div>
);

const TakeCard: React.FC<{
  children: React.ReactNode;
  color?: string;
}> = ({ children, color = COR }) => (
  <div
    style={{
      background: CARD,
      border: `1px solid ${LINE}`,
      borderLeft: `4px solid ${color}`,
      borderRadius: 14,
      padding: '24px 28px',
    }}
  >
    <div style={{ fontFamily: SANS, fontSize: 32, color: GRY, lineHeight: 1.6 }}>
      {children}
    </div>
  </div>
);

const ProgressBar: React.FC<{ frame: number; total: number }> = ({
  frame,
  total,
}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 4,
      zIndex: 200,
      background: 'rgba(255,255,255,0.06)',
    }}
  >
    <div
      style={{
        height: '100%',
        width: `${(frame / (total - 1)) * 100}%`,
        background: `linear-gradient(90deg, ${COR}, ${BLU})`,
        borderRadius: '0 2px 2px 0',
      }}
    />
  </div>
);

// Animated horizontal bar (div-based)
const HBar: React.FC<{
  label: string;
  sub: string;
  pct: number;
  display: string;
  color: string;
  frame: number;
  delay: number;
  maxW: number;
}> = ({ label, sub, pct, display, color, frame, delay, maxW }) => {
  const barW = ci(frame, delay, delay + 40, 0, pct * maxW);
  return (
    <div style={{ ...fu(frame, delay), marginBottom: 28 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 8,
        }}
      >
        <div>
          <span style={{ fontFamily: SANS, fontSize: 34, color: WHT, fontWeight: 600 }}>
            {label}
          </span>
          {sub && (
            <span
              style={{ fontFamily: MONO, fontSize: 22, color: DIM, marginLeft: 14 }}
            >
              {sub}
            </span>
          )}
        </div>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 36,
            color,
            fontWeight: 700,
            marginLeft: 16,
          }}
        >
          {display}
        </span>
      </div>
      <div
        style={{
          height: 14,
          background: `${color}20`,
          borderRadius: 7,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: barW,
            height: '100%',
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            borderRadius: 7,
          }}
        />
      </div>
    </div>
  );
};

// ── Data ─────────────────────────────────────────────────────────
const EBITDA_SEGS = [
  { pct: 0.5762, color: COR,   label: 'FMCG',       display: '57.6%', note: 'Margin engine + HPC growth driver' },
  { pct: 0.2800, color: BLU,   label: 'Edible Oil',  display: '28.0%', note: '2–4% EBITDA band maintained' },
  { pct: 0.1438, color: SLATE, label: 'Foods',        display: '14.4%', note: 'Ethnic-led · staples under pressure' },
];

const GUIDANCE_BARS = [
  { label: 'HPC',      sub: 'Home & Personal Care', pct: 0.75, display: '~15%',   color: GRN  },
  { label: 'Foods',    sub: 'Blended portfolio',    pct: 0.50, display: '8–10%',  color: BLU  },
  { label: 'Veg Oils', sub: 'Edible oil volumes',   pct: 0.25, display: '3–5%',   color: `${BLU}88` },
];

const MARGIN_BARS = [
  { label: 'HPC EBITDA margin',     sub: '', pct: 0.90, display: '18%+', color: GRN },
  { label: 'Edible Oil EBITDA',     sub: '', pct: 0.20, display: '~4%',  color: BLU },
];

// ── Scene 1: Title (0–119, 4s) ────────────────────────────────────
const SceneTitle: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 6, 38, 0, 200);

  return (
    <AbsoluteFill
      style={{
        background: BG,
        padding: '100px 80px',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 70% 20%, ${BLU}16, transparent 55%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ ...fu(f, 0), marginBottom: 20 }}>
        <Pill text="EARNINGS CALL ANALYSIS" color={BLU} />
      </div>

      <div style={{ width: lineW, height: 4, background: COR, borderRadius: 2, marginBottom: 32 }} />

      <div style={{ ...fu(f, 12), marginBottom: 24 }}>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 78,
            fontWeight: 700,
            color: WHT,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
          }}
        >
          Patanjali Foods
          <br />
          Q4 FY26
        </div>
      </div>

      <div style={{ ...fu(f, 24), marginBottom: 52 }}>
        <div style={{ fontFamily: SANS, fontSize: 36, color: GRY, lineHeight: 1.6 }}>
          Highest-ever quarterly revenue · HPC integration complete
          <br />
          Earnings call held May 30, 2026
        </div>
      </div>

      {/* Management tone badge */}
      <div
        style={{
          ...fu(f, 38),
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginBottom: 52,
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 24, color: DIM, letterSpacing: '0.08em' }}>
          MANAGEMENT TONE
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: `${GRN}18`,
            border: `1.5px solid ${GRN}`,
            borderRadius: 100,
            padding: '10px 26px',
          }}
        >
          <div
            style={{ width: 8, height: 8, borderRadius: '50%', background: GRN }}
          />
          <span style={{ fontFamily: MONO, fontSize: 24, color: GRN, letterSpacing: '0.06em' }}>
            OPTIMISTIC ↑
          </span>
        </div>
      </div>

      <div style={fu(f, 52)}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 24,
            letterSpacing: '0.1em',
            color: DIM,
            textTransform: 'uppercase' as const,
          }}
        >
          19 JUN 2026 · PERIVIS MARKET INTELLIGENCE
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 2: EBITDA Donut (120–299, 6s) ──────────────────────────
const SceneEBITDA: React.FC = () => {
  const f = useCurrentFrame();
  const r = 190, sw = 62, cx = 310, cy = 400;
  const circ = 2 * Math.PI * r;
  const progress = ci(f, 20, 75);

  // Pre-compute offsets to avoid mutation in JSX
  let _acc = 0;
  const segData = EBITDA_SEGS.map((s) => {
    const offset = -(_acc * circ) - circ / 4;
    _acc += s.pct;
    return { ...s, offset };
  });

  const centerOpacity = ci(f, 40, 60);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 35% 55%, ${COR}10, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="EBITDA SEGMENT MIX · Q4 FY26" color={COR} />
      </div>
      <div style={{ padding: '20px 80px 0', ...fu(f, 10) }}>
        <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          FMCG carries
          <br />
          the margin load
        </div>
      </div>

      {/* Chart area */}
      <div style={{ flex: 1, position: 'relative', margin: '24px 80px 0' }}>
        {/* SVG Donut */}
        <svg
          style={{ position: 'absolute', left: 0, top: 0, width: 700, height: 700 }}
          viewBox="0 0 700 700"
        >
          {/* Track ring */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={LINE}
            strokeWidth={sw + 2}
          />
          {/* Animated segments */}
          {segData.map((s, i) => (
            <circle
              key={i}
              r={r}
              cx={cx}
              cy={cy}
              fill="none"
              stroke={s.color}
              strokeWidth={sw}
              strokeDasharray={`${progress * s.pct * circ} ${circ}`}
              strokeDashoffset={s.offset}
            />
          ))}
          {/* Center labels */}
          <text
            x={cx}
            y={cy - 16}
            textAnchor="middle"
            fill={WHT}
            fontSize="30"
            fontFamily={MONO}
            fontWeight="700"
            opacity={centerOpacity}
          >
            EBITDA
          </text>
          <text
            x={cx}
            y={cy + 24}
            textAnchor="middle"
            fill={GRY}
            fontSize="26"
            fontFamily={MONO}
            opacity={centerOpacity}
          >
            MIX
          </text>
        </svg>

        {/* Legend — right half */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 470,
          }}
        >
          {EBITDA_SEGS.map((s, i) => (
            <div key={i} style={{ ...fu(f, 38 + i * 16), marginBottom: 44 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 3,
                    background: s.color,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: SANS,
                    fontSize: 32,
                    color: WHT,
                    fontWeight: 600,
                  }}
                >
                  {s.label}
                </span>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 38,
                    color: s.color,
                    marginLeft: 'auto',
                    fontWeight: 700,
                  }}
                >
                  {s.display}
                </span>
              </div>
              <div style={{ paddingLeft: 30 }}>
                <span style={{ fontFamily: MONO, fontSize: 22, color: DIM }}>
                  {s.note}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '0 80px 80px', ...fu(f, 96) }}>
        <TakeCard color={COR}>
          FMCG + HPC is the profitability engine.{' '}
          <span style={{ color: WHT }}>
            Edible oil protects topline — margins require watching in volatile quarters.
          </span>
        </TakeCard>
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 3: FY27 Guidance — Horizontal Bars (300–509, 7s) ───────
const SceneGuidance: React.FC = () => {
  const f = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: BG,
        padding: '80px',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 80% 30%, ${BLU}10, transparent 55%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ ...fu(f, 0), marginBottom: 16 }}>
        <Pill text="FY27 GUIDANCE · EXPLICIT TARGETS" color={BLU} />
      </div>
      <div style={{ ...fu(f, 10), marginBottom: 44 }}>
        <div style={{ fontFamily: SANS, fontSize: 58, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Management is
          <br />
          quantitatively bullish
        </div>
      </div>

      {/* Volume growth section */}
      <div style={{ ...fu(f, 24), marginBottom: 16 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 24,
            color: DIM,
            letterSpacing: '0.1em',
            textTransform: 'uppercase' as const,
          }}
        >
          VOLUME GROWTH TARGETS
        </div>
      </div>
      {GUIDANCE_BARS.map((b, i) => (
        <HBar key={i} {...b} frame={f} delay={34 + i * 14} maxW={800} />
      ))}

      {/* Margin section */}
      <div style={{ ...fu(f, 82), marginTop: 24, marginBottom: 16 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 24,
            color: DIM,
            letterSpacing: '0.1em',
            textTransform: 'uppercase' as const,
          }}
        >
          MARGIN TARGETS
        </div>
      </div>
      {MARGIN_BARS.map((b, i) => (
        <HBar key={i} {...b} frame={f} delay={94 + i * 14} maxW={800} />
      ))}

      {/* Blended EBITDA callout */}
      <div style={{ ...fu(f, 138), marginTop: 32 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 32,
            background: `${COR}14`,
            border: `1.5px solid ${COR}`,
            borderRadius: 14,
            padding: '22px 30px',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 24,
                color: DIM,
                letterSpacing: '0.08em',
                textTransform: 'uppercase' as const,
              }}
            >
              BLENDED EBITDA GROWTH
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 56,
                fontWeight: 700,
                color: COR,
                lineHeight: 1,
                marginTop: 4,
              }}
            >
              12–15%
            </div>
          </div>
          <div style={{ fontFamily: SANS, fontSize: 30, color: GRY, lineHeight: 1.55 }}>
            Segment-specific targets with
            <br />
            geopolitical qualifiers attached
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 4: Edible Oil Volumes — SVG Grouped Bars (510–659, 5s) ─
const SceneVolumes: React.FC = () => {
  const f = useCurrentFrame();

  // Layout constants
  const MAX_H = 360, TOP = 40, MAX_VAL = 26;
  const BW = 155, INN_GAP = 36, OUT_GAP = 90;
  const GRP_W = BW * 2 + INN_GAP;
  const TOT_W = GRP_W * 2 + OUT_GAP;
  const SX = (920 - TOT_W) / 2; // ~40

  const bars = [
    { label: 'Q4 FY25', val: 18.84, color: `${BLU}66`, x: SX },
    { label: 'Q4 FY26', val: 20.3,  color: BLU,         x: SX + BW + INN_GAP },
    { label: 'FY25',    val: 23.64, color: `${COR}66`,  x: SX + GRP_W + OUT_GAP },
    { label: 'FY26',    val: 25.1,  color: COR,          x: SX + GRP_W + OUT_GAP + BW + INN_GAP },
  ];

  const baseY = TOP + MAX_H;
  const GRID_VALS = [5, 10, 15, 20, 25];

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 60%, ${BLU}0e, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="EDIBLE OIL VOLUMES · YoY COMPARISON" color={BLU} />
      </div>
      <div style={{ padding: '16px 80px 0', ...fu(f, 10) }}>
        <div style={{ fontFamily: SANS, fontSize: 58, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Volume up YoY
          <br />
          across the board
        </div>
      </div>
      <div style={{ padding: '8px 80px 0', ...fu(f, 20) }}>
        <div style={{ fontFamily: MONO, fontSize: 26, color: DIM }}>
          Lakh Metric Tons
        </div>
      </div>

      {/* Chart */}
      <div
        style={{
          flex: 1,
          padding: '16px 80px 0',
          minHeight: 0,
        }}
      >
        <svg
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
          viewBox={`0 0 920 ${TOP + MAX_H + 110}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Gridlines */}
          {GRID_VALS.map((v) => {
            const gy = baseY - (v / MAX_VAL) * MAX_H;
            return (
              <g key={v}>
                <line x1={0} y1={gy} x2={920} y2={gy} stroke={LINE} strokeWidth={1} />
                <text
                  x={-6}
                  y={gy + 6}
                  textAnchor="end"
                  fill={DIM}
                  fontSize="20"
                  fontFamily={MONO}
                >
                  {v}
                </text>
              </g>
            );
          })}

          {/* Baseline */}
          <line x1={0} y1={baseY} x2={920} y2={baseY} stroke={LINE} strokeWidth={2} />

          {/* Group divider */}
          <line
            x1={SX + GRP_W + OUT_GAP / 2}
            y1={TOP}
            x2={SX + GRP_W + OUT_GAP / 2}
            y2={baseY + 10}
            stroke={LINE}
            strokeWidth={1}
            strokeDasharray="6 6"
          />

          {/* Bars */}
          {bars.map((b, i) => {
            const h = ci(f, 28 + i * 10, 68 + i * 10, 0, (b.val / MAX_VAL) * MAX_H);
            const vOp = ci(f, 54 + i * 10, 70 + i * 10);
            const by = baseY - h;
            return (
              <g key={i}>
                <defs>
                  <linearGradient id={`vg4_${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={b.color} />
                    <stop offset="100%" stopColor={`${b.color}44`} />
                  </linearGradient>
                </defs>
                <rect
                  x={b.x}
                  y={by}
                  width={BW}
                  height={h}
                  rx={6}
                  fill={`url(#vg4_${i})`}
                />
                <text
                  x={b.x + BW / 2}
                  y={by - 10}
                  textAnchor="middle"
                  fill={b.color}
                  fontSize="26"
                  fontFamily={MONO}
                  fontWeight="700"
                  opacity={vOp}
                >
                  {b.val}
                </text>
                <text
                  x={b.x + BW / 2}
                  y={baseY + 36}
                  textAnchor="middle"
                  fill={GRY}
                  fontSize="22"
                  fontFamily={MONO}
                >
                  {b.label}
                </text>
              </g>
            );
          })}

          {/* Group labels */}
          <text
            x={SX + GRP_W / 2}
            y={baseY + 72}
            textAnchor="middle"
            fill={DIM}
            fontSize="22"
            fontFamily={MONO}
          >
            QUARTERLY
          </text>
          <text
            x={SX + GRP_W + OUT_GAP + GRP_W / 2}
            y={baseY + 72}
            textAnchor="middle"
            fill={DIM}
            fontSize="22"
            fontFamily={MONO}
          >
            FULL YEAR
          </text>
        </svg>
      </div>

      {/* Stat chips */}
      <div
        style={{
          display: 'flex',
          gap: 20,
          padding: '12px 80px 60px',
        }}
      >
        {[
          { label: 'BRANDED OILS', val: '~75%', sub: 'of edible oil revenue', color: BLU },
          { label: 'PRICE PASS-THROUGH', val: '~100%', sub: 'daily edible oil pricing', color: GRN },
          { label: 'OIL EBITDA MARGIN', val: '2.58%', sub: 'within 2–4% target band', color: COR },
        ].map((c, i) => (
          <div
            key={i}
            style={{
              ...fu(f, 100 + i * 10),
              flex: 1,
              background: CARD,
              border: `1px solid ${LINE}`,
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 20,
                color: DIM,
                letterSpacing: '0.06em',
                marginBottom: 6,
              }}
            >
              {c.label}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 38, fontWeight: 700, color: c.color }}>
              {c.val}
            </div>
            <div style={{ fontFamily: SANS, fontSize: 24, color: GRY, marginTop: 4 }}>
              {c.sub}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 5: Plantation EBITDA Surge — SVG Bars (660–794, 4.5s) ──
const ScenePlantation: React.FC = () => {
  const f = useCurrentFrame();

  const MAX_H = 440, TOP = 50, MAX_VAL = 380;
  const BW = 200, GAP = 220;
  const SX = (920 - BW * 2 - GAP) / 2;

  const pBars = [
    { label: 'Q4 FY25', val: 203, display: '₹203 Cr', color: `${BLU}88` },
    { label: 'Q4 FY26', val: 357, display: '₹357 Cr', color: GRN },
  ];

  const baseY = TOP + MAX_H;

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 65%, ${GRN}0a, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="OIL PALM PLANTATION EBITDA" color={GRN} />
      </div>
      <div style={{ padding: '16px 80px 0', ...fu(f, 10) }}>
        <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          EBITDA nearly
          <br />
          doubled YoY
        </div>
      </div>
      <div style={{ padding: '8px 80px 0', ...fu(f, 20) }}>
        <div style={{ fontFamily: SANS, fontSize: 34, color: GRY, lineHeight: 1.5 }}>
          Volume maturity + palm price uptick · Q4 revenue: ₹1,793 Cr
        </div>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, padding: '16px 80px 0', minHeight: 0 }}>
        <svg
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
          viewBox={`0 0 920 ${TOP + MAX_H + 110}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Gridlines */}
          {[100, 200, 300].map((v) => {
            const gy = baseY - (v / MAX_VAL) * MAX_H;
            return (
              <g key={v}>
                <line x1={0} y1={gy} x2={920} y2={gy} stroke={LINE} strokeWidth={1} />
                <text
                  x={-6}
                  y={gy + 6}
                  textAnchor="end"
                  fill={DIM}
                  fontSize="20"
                  fontFamily={MONO}
                >
                  {v}
                </text>
              </g>
            );
          })}
          <line x1={0} y1={baseY} x2={920} y2={baseY} stroke={LINE} strokeWidth={2} />

          {/* Bars */}
          {pBars.map((b, i) => {
            const h = ci(f, 26 + i * 20, 70 + i * 20, 0, (b.val / MAX_VAL) * MAX_H);
            const vOp = ci(f, 56 + i * 20, 72 + i * 20);
            const bx = SX + i * (BW + GAP);
            const by = baseY - h;
            return (
              <g key={i}>
                <defs>
                  <linearGradient id={`pg4_${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={b.color} />
                    <stop offset="100%" stopColor={`${b.color}44`} />
                  </linearGradient>
                </defs>
                <rect x={bx} y={by} width={BW} height={h} rx={8} fill={`url(#pg4_${i})`} />
                <text
                  x={bx + BW / 2}
                  y={by - 14}
                  textAnchor="middle"
                  fill={b.color}
                  fontSize="32"
                  fontFamily={MONO}
                  fontWeight="700"
                  opacity={vOp}
                >
                  {b.display}
                </text>
                <text
                  x={bx + BW / 2}
                  y={baseY + 40}
                  textAnchor="middle"
                  fill={GRY}
                  fontSize="26"
                  fontFamily={MONO}
                >
                  {b.label}
                </text>
              </g>
            );
          })}

          {/* +75.9% growth annotation between bars */}
          <text
            x={920 / 2}
            y={baseY - (357 / MAX_VAL) * MAX_H / 2}
            textAnchor="middle"
            fill={GRN}
            fontSize="46"
            fontFamily={MONO}
            fontWeight="700"
            opacity={ci(f, 82, 98)}
          >
            +75.9%
          </text>
        </svg>
      </div>

      <div style={{ padding: '0 80px 80px', ...fu(f, 102) }}>
        <TakeCard color={GRN}>
          ₹203 Cr → ₹357 Cr in one year.{' '}
          <span style={{ color: WHT }}>
            Volume scale + palm price is a clean compounding story.
          </span>
        </TakeCard>
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 6: Red Flags + Foods EBITDA (795–959, 5.5s) ─────────────
const SceneRisk: React.FC = () => {
  const f = useCurrentFrame();

  // Foods EBITDA comparison (bar-based)
  const FOODS_MAX = 70;
  const foodsData = [
    { label: 'Ethnic Foods', val: 66,   display: '₹66 Cr',    color: BLU  },
    { label: 'Staples',      val: 5.46, display: '₹5.46 Cr',  color: AMB  },
  ];

  const flags = [
    {
      icon: '↑',
      label: 'Working capital build',
      sub: 'Receivables + borrowings both increased · collection "quarter or two"',
      color: AMB,
    },
    {
      icon: '⏳',
      label: 'Inflation not yet absorbed',
      sub: '"Impact going to be witnessed now" — near-term margin risk this quarter',
      color: AMB,
    },
    {
      icon: '~',
      label: 'Precision gaps on call',
      sub: 'Multiple "said erroneously" corrections noted — reduce modeling confidence',
      color: `${AMB}99`,
    },
  ];

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column', padding: '80px' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 40%, ${AMB}0a, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ ...fu(f, 0), marginBottom: 16 }}>
        <Pill text="⚠  RED FLAGS · FOODS EBITDA SPLIT" color={AMB} />
      </div>
      <div style={{ ...fu(f, 10), marginBottom: 36 }}>
        <div style={{ fontFamily: SANS, fontSize: 54, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          Ethnic vs Staples:
          <br />
          a 12× gap
        </div>
      </div>

      <div style={{ display: 'flex', gap: 44, flex: 1, minHeight: 0 }}>
        {/* Left: Foods EBITDA bars */}
        <div style={{ ...fu(f, 20), width: 350, flexShrink: 0 }}>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 22,
              color: DIM,
              letterSpacing: '0.08em',
              marginBottom: 20,
              textTransform: 'uppercase' as const,
            }}
          >
            Foods EBITDA Q4 FY26
          </div>

          {foodsData.map((b, i) => {
            const barFraction = ci(f, 30 + i * 18, 70 + i * 18, 0, b.val / FOODS_MAX);
            return (
              <div key={i} style={{ ...fu(f, 32 + i * 18), marginBottom: 36 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <span style={{ fontFamily: SANS, fontSize: 30, color: WHT, fontWeight: 600 }}>
                    {b.label}
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: 30, color: b.color, fontWeight: 700 }}>
                    {b.display}
                  </span>
                </div>
                <div
                  style={{
                    height: 16,
                    background: `${b.color}20`,
                    borderRadius: 8,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${barFraction * 100}%`,
                      height: '100%',
                      background: `linear-gradient(90deg, ${b.color}, ${b.color}cc)`,
                      borderRadius: 8,
                    }}
                  />
                </div>
              </div>
            );
          })}

          <div style={{ ...fu(f, 72), marginTop: 12 }}>
            <div style={{ fontFamily: SANS, fontSize: 28, color: GRY, lineHeight: 1.55 }}>
              Staples (rice, ghee) dragging.
              <br />
              Ethnic holds the margin floor.
            </div>
          </div>
        </div>

        {/* Right: Red flags */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          {flags.map((flag, i) => (
            <div
              key={i}
              style={{
                ...fu(f, 44 + i * 18),
                background: CARD,
                border: `1px solid ${LINE}`,
                borderLeft: `4px solid ${flag.color}`,
                borderRadius: 14,
                padding: '22px 22px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 8,
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 28, color: flag.color }}>
                  {flag.icon}
                </span>
                <span
                  style={{
                    fontFamily: SANS,
                    fontSize: 30,
                    color: WHT,
                    fontWeight: 600,
                  }}
                >
                  {flag.label}
                </span>
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 26,
                  color: GRY,
                  lineHeight: 1.5,
                }}
              >
                {flag.sub}
              </div>
            </div>
          ))}

          {/* Credibility badge */}
          <div
            style={{
              ...fu(f, 102),
              background: `${AMB}14`,
              border: `1.5px solid ${AMB}`,
              borderRadius: 12,
              padding: '18px 22px',
              textAlign: 'center' as const,
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 22,
                color: DIM,
                letterSpacing: '0.08em',
                marginBottom: 4,
              }}
            >
              MANAGEMENT CREDIBILITY
            </div>
            <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 700, color: AMB }}>
              MEDIUM
            </div>
            <div style={{ fontFamily: SANS, fontSize: 24, color: GRY, marginTop: 4 }}>
              Margin discipline ✓ · Precision gaps ⚠
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 7: Bottom Line (960–1049, 3s) ──────────────────────────
const SceneBottom: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = ci(f, 8, 40, 0, 280);

  const watchpoints = [
    { text: 'Q1 FY27 margin — inflation impact arriving NOW', color: AMB },
    { text: 'HPC scaling to 18%+ is the quality swing factor', color: GRN },
    { text: 'Working capital normalization: watch 1–2 qtrs', color: BLU },
  ];

  return (
    <AbsoluteFill
      style={{
        background: BG,
        padding: '120px 80px',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 20% 80%, ${COR}0f, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ ...fu(f, 0), marginBottom: 16 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 26,
            letterSpacing: '0.12em',
            color: COR,
            textTransform: 'uppercase' as const,
          }}
        >
          BOTTOM LINE
        </div>
      </div>

      <div
        style={{
          width: lineW,
          height: 4,
          background: COR,
          borderRadius: 2,
          marginBottom: 32,
        }}
      />

      <div style={{ ...fu(f, 10), marginBottom: 48 }}>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 70,
            fontWeight: 700,
            color: WHT,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}
        >
          Optimistic tone.
          <br />
          Near-term risk real.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 56 }}>
        {watchpoints.map((w, i) => (
          <div
            key={i}
            style={{
              ...fu(f, 26 + i * 14),
              display: 'flex',
              alignItems: 'flex-start',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: w.color,
                marginTop: 14,
                flexShrink: 0,
              }}
            />
            <div style={{ fontFamily: SANS, fontSize: 34, color: GRY, lineHeight: 1.5 }}>
              {w.text}
            </div>
          </div>
        ))}
      </div>

      <div style={fu(f, 70)}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 24,
            letterSpacing: '0.1em',
            color: DIM,
            textTransform: 'uppercase' as const,
          }}
        >
          PERIVIS · MARKET INTELLIGENCE
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Root composition ──────────────────────────────────────────────
// 1050 frames = 35s @ 30fps
// Scene timing:
//   Title           :   0–119  (120f, 4.0s)
//   EBITDA Donut    : 120–299  (180f, 6.0s)
//   FY27 Guidance   : 300–509  (210f, 7.0s)
//   Volumes (SVG)   : 510–659  (150f, 5.0s)
//   Plantation (SVG): 660–794  (135f, 4.5s)
//   Red Flags       : 795–959  (165f, 5.5s)
//   Bottom Line     : 960–1049 ( 90f, 3.0s)
export const PatanjaliFY26: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Sequence from={0}   durationInFrames={120}><SceneTitle />     </Sequence>
      <Sequence from={120} durationInFrames={180}><SceneEBITDA />    </Sequence>
      <Sequence from={300} durationInFrames={210}><SceneGuidance />  </Sequence>
      <Sequence from={510} durationInFrames={150}><SceneVolumes />   </Sequence>
      <Sequence from={660} durationInFrames={135}><ScenePlantation /></Sequence>
      <Sequence from={795} durationInFrames={165}><SceneRisk />      </Sequence>
      <Sequence from={960} durationInFrames={90}> <SceneBottom />    </Sequence>

      <ProgressBar frame={frame} total={durationInFrames} />
    </AbsoluteFill>
  );
};
