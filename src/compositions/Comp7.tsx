// src/compositions/Comp7.tsx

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
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=IBM+Plex+Sans:wght@300;400;500;600;700;800&display=swap';
  document.head.appendChild(l);
})();

// ── palette ──────────────────────────────────────────────────────
const BG   = '#0a0c0f';
const CARD = '#0f1218';
const LINE = '#1a2030';
const WHT  = '#e8edf2';
const GRY  = '#8899aa';
const DIM  = '#4a5568';
const GRN  = '#00e5a0';
const RED  = '#ef4444';

const MONO = "'IBM Plex Mono', monospace";
const SANS = "'IBM Plex Sans', system-ui, sans-serif";

// ── helpers ──────────────────────────────────────────────────────
const ci = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

// slower, gentler entrance — used everywhere instead of the old fast `fu`
function reveal(frame: number, delay: number, dur = 24): React.CSSProperties {
  const f = frame - delay;
  return {
    opacity: ci(f, 0, dur),
    transform: `translateY(${ci(f, 0, dur, 20, 0)}px)`,
  };
}

// ── prop types ───────────────────────────────────────────────────

interface HeroNumberData {
  headline: string;
  heroValue: string;
  heroLabel: string;
  changePercent: string;
  isPositive: boolean;
  source: string;
}

interface TextStatementData {
  lines: string[];
}

interface PunchCardData {
  line1: string;
  line2: string;
  ticker: string;
}

interface Scene {
  type: 'hero_number' | 'text_statement' | 'punch_card';
  durationFrames: number;
  data: HeroNumberData | TextStatementData | PunchCardData;
}

export interface Comp7Props {
  archetype: 'A' | 'B' | 'C' | 'D';
  accentColor: string;
  fps: number;
  showWatermark: boolean;
  scenes: Scene[];
}

export const defaultProps: Comp7Props = {
  archetype: 'A',
  accentColor: '#c8441a',
  fps: 30,
  showWatermark: true,
  scenes: [
    {
      type: 'hero_number',
      durationFrames: 150,
      data: {
        headline: 'Default headline',
        heroValue: '₹0',
        heroLabel: 'Value',
        changePercent: '+0%',
        isPositive: true,
        source: 'Default Source',
      },
    },
  ],
};

// ── shared atoms ─────────────────────────────────────────────────

const Pill: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center',
    background: `${color}1c`, border: `1.5px solid ${color}`,
    borderRadius: 8, padding: '10px 24px',
  }}>
    <span style={{ fontFamily: MONO, fontSize: 24, letterSpacing: '0.1em', color, textTransform: 'uppercase' as const }}>
      {text}
    </span>
  </div>
);

const SceneIndex: React.FC<{ current: number; total: number; accentColor: string }> = ({ current, total, accentColor }) => (
  <div style={{ position: 'absolute', top: 40, right: 80, display: 'flex', gap: 8, zIndex: 50 }}>
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} style={{
        width: i === current ? 32 : 10, height: 6, borderRadius: 3,
        background: i === current ? accentColor : LINE,
      }} />
    ))}
  </div>
);

const ProgressBar: React.FC<{ frame: number; total: number; accentColor: string }> = ({ frame, total, accentColor }) => (
  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 5, zIndex: 200, background: 'rgba(255,255,255,0.06)' }}>
    <div style={{ height: '100%', width: `${(frame / (total - 1)) * 100}%`, background: `linear-gradient(90deg, ${accentColor}, ${GRN})`, borderRadius: '0 3px 3px 0' }} />
  </div>
);

const GridBackdrop: React.FC<{ accentColor: string; frame: number }> = ({ accentColor, frame }) => (
  <>
    <div style={{
      position: 'absolute', inset: 0,
      backgroundImage: `linear-gradient(${accentColor}0c 1px, transparent 1px), linear-gradient(90deg, ${accentColor}0c 1px, transparent 1px)`,
      backgroundSize: '56px 56px',
      opacity: ci(frame, 0, 40, 0, 0.55),
    }} />
    <div style={{
      position: 'absolute', inset: 0,
      background: `radial-gradient(ellipse at 22% 15%, ${accentColor}1c, transparent 48%), radial-gradient(ellipse at 88% 85%, ${accentColor}14, transparent 42%)`,
      pointerEvents: 'none',
    }} />
  </>
);

// Small stat box used to fill secondary data bands — reused across all scenes
const StatBox: React.FC<{ label: string; value: string; accentColor: string; valueColor?: string; frame: number; delay: number }> =
  ({ label, value, accentColor, valueColor, frame, delay }) => (
  <div style={{ ...reveal(frame, delay, 18), flex: 1, background: CARD, border: `1px solid ${LINE}`, borderTop: `3px solid ${accentColor}`, borderRadius: 10, padding: '18px 20px' }}>
    <div style={{ fontFamily: MONO, fontSize: 16, color: DIM, letterSpacing: '0.1em' }}>{label}</div>
    <div style={{ fontFamily: MONO, fontSize: 26, color: valueColor ?? WHT, fontWeight: 700, marginTop: 6 }}>{value}</div>
  </div>
);

// ── Scene: hero_number — full canvas divided into 4 fixed bands ───
// Band 1: header/pill   Band 2: headline   Band 3: hero stat (large)
// Band 4: secondary stat row (3 boxes, always rendered, fills bottom third)
const SceneHeroNumber: React.FC<{ data: HeroNumberData; accentColor: string; totalFrames: number; idx: number; sceneCount: number }> =
  ({ data, accentColor, totalFrames, idx, sceneCount }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 36, 0, 180);
  const valS  = ci(f, 30, 64, 0.65, 1);
  const valO  = ci(f, 30, 56);
  const changeColor = data.isPositive ? GRN : RED;
  const arrow = data.isPositive ? '▲' : '▼';

  // derive a couple of secondary stats from headline/source so the band never looks empty
  const periodLabel = data.isPositive ? 'GROWTH PHASE' : 'DECLINE PHASE';

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <GridBackdrop accentColor={accentColor} frame={f} />
      <SceneIndex current={idx} total={sceneCount} accentColor={accentColor} />

      {/* Band 1: header — fixed height */}
      <div style={{ height: 130, padding: '72px 80px 0', ...reveal(f, 0, 20) }}>
        <Pill text={data.source} color={accentColor} />
        <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginTop: 18 }} />
      </div>

      {/* Band 2: headline — fixed height, large type to claim space */}
      <div style={{ height: 180, padding: '8px 80px 0', ...reveal(f, 14, 22) }}>
        <div style={{ fontFamily: SANS, fontSize: 58, fontWeight: 700, color: WHT, lineHeight: 1.15, maxWidth: 920 }}>
          {data.headline}
        </div>
      </div>

      {/* Band 3: hero stat — fixed height, full-width card */}
      <div style={{ height: 460, padding: '24px 80px 0', display: 'flex', alignItems: 'center' }}>
        <div style={{
          opacity: valO, transform: `scale(${valS})`, transformOrigin: 'left center',
          width: '100%', background: `${accentColor}16`, border: `3px solid ${accentColor}`, borderRadius: 22,
          padding: '40px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: accentColor, letterSpacing: '0.12em' }}>{data.heroLabel.toUpperCase()}</div>
            <div style={{ fontFamily: MONO, fontSize: 124, fontWeight: 700, color: WHT, lineHeight: 1, letterSpacing: '-0.03em', marginTop: 10 }}>
              {data.heroValue}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: changeColor }}>{arrow}</div>
            <div style={{ fontFamily: MONO, fontSize: 48, fontWeight: 700, color: changeColor, marginTop: 6 }}>{data.changePercent}</div>
            <div style={{ fontFamily: MONO, fontSize: 16, color: DIM, marginTop: 4 }}>vs prior period</div>
          </div>
        </div>
      </div>

      {/* Band 4: secondary stat row — always 3 boxes, fills the lower third */}
      <div style={{ flex: 1, padding: '0 80px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <StatBox label="STATUS" value={data.isPositive ? 'POSITIVE' : 'NEGATIVE'} valueColor={changeColor} accentColor={accentColor} frame={f} delay={62} />
          <StatBox label="PHASE" value={periodLabel} accentColor={accentColor} frame={f} delay={70} />
          <StatBox label="ENTITY" value={data.source.split(' ')[0].toUpperCase()} accentColor={accentColor} frame={f} delay={78} />
        </div>
      </div>

      <ProgressBar frame={f} total={totalFrames} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

// ── Scene: text_statement — full bleed numbered cards, no centering ──
const SceneTextStatement: React.FC<{ data: TextStatementData; accentColor: string; totalFrames: number; idx: number; sceneCount: number }> =
  ({ data, accentColor, totalFrames, idx, sceneCount }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 36, 0, 180);
  const n = data.lines.length;

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <GridBackdrop accentColor={accentColor} frame={f} />
      <SceneIndex current={idx} total={sceneCount} accentColor={accentColor} />

      {/* Band 1: header */}
      <div style={{ height: 130, padding: '72px 80px 0', ...reveal(f, 0, 20) }}>
        <Pill text="KEY TAKEAWAYS" color={accentColor} />
        <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginTop: 18 }} />
      </div>

      {/* Band 2: numbered cards — each card given a fixed share of remaining height */}
      <div style={{ flex: 1, padding: '20px 80px 0', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {data.lines.map((line, i) => {
          const delay = 24 + i * 36; // staggered, slower — sequential not simultaneous
          return (
            <div key={i} style={{ ...reveal(f, delay, 22), flex: 1, display: 'flex', alignItems: 'stretch', gap: 24 }}>
              <div style={{
                width: 90, flexShrink: 0, borderRadius: 16,
                background: `${accentColor}1a`, border: `2px solid ${accentColor}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontFamily: MONO, fontSize: 40, fontWeight: 700, color: accentColor }}>{i + 1}</span>
              </div>
              <div style={{
                flex: 1, background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${accentColor}`,
                borderRadius: 16, padding: '0 32px', display: 'flex', alignItems: 'center',
              }}>
                <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 600, color: WHT, lineHeight: 1.3 }}>
                  {line}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Band 3: footer summary — fixed height, always present */}
      <div style={{ height: 110, padding: '0 80px 50px', ...reveal(f, 24 + n * 36 + 10, 18) }}>
        <div style={{ display: 'flex', gap: 16, height: '100%' }}>
          <StatBox label="DATA POINTS" value={String(n)} accentColor={accentColor} frame={f} delay={24 + n * 36 + 10} />
          <StatBox label="SOURCE TYPE" value="EARNINGS CALL" accentColor={accentColor} frame={f} delay={24 + n * 36 + 16} />
        </div>
      </div>

      <ProgressBar frame={f} total={totalFrames} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

// ── Scene: punch_card — headline + takeaway + dense metric grid ───
const ScenePunchCard: React.FC<{ data: PunchCardData; accentColor: string; showWatermark: boolean; totalFrames: number; idx: number; sceneCount: number }> =
  ({ data, accentColor, showWatermark, totalFrames, idx, sceneCount }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 36, 0, 220);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <GridBackdrop accentColor={accentColor} frame={f} />
      <SceneIndex current={idx} total={sceneCount} accentColor={accentColor} />

      {/* Band 1: header */}
      <div style={{ height: 130, padding: '72px 80px 0', ...reveal(f, 0, 20) }}>
        {data.ticker && <Pill text={data.ticker} color={accentColor} />}
        <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginTop: 18 }} />
      </div>

      {/* Band 2: big takeaway statement */}
      <div style={{ height: 240, padding: '16px 80px 0', ...reveal(f, 22, 26) }}>
        <div style={{ fontFamily: SANS, fontSize: 58, fontWeight: 800, color: WHT, lineHeight: 1.16, letterSpacing: '-0.02em' }}>
          {data.line1}
        </div>
      </div>

      {/* Band 3: supporting takeaway card */}
      <div style={{ height: 160, padding: '8px 80px 0', ...reveal(f, 52, 24) }}>
        <div style={{ background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${accentColor}`, borderRadius: 16, padding: '26px 32px', height: '100%', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontFamily: SANS, fontSize: 32, color: GRY, lineHeight: 1.5 }}>{data.line2}</div>
        </div>
      </div>

      {/* Band 4: dense metric grid — 2x2, fills remaining space, always rendered */}
      <div style={{ flex: 1, padding: '20px 80px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 14, flex: 1 }}>
          <StatBox label="TICKER" value={data.ticker || '—'} accentColor={accentColor} frame={f} delay={84} />
          <StatBox label="SIGNAL TYPE" value="EARNINGS" accentColor={accentColor} frame={f} delay={92} />
        </div>
        <div style={{ display: 'flex', gap: 14, flex: 1 }}>
          <StatBox label="TRACKED BY" value="PERIVIS" accentColor={accentColor} frame={f} delay={100} />
          <StatBox label="STATUS" value="CONFIRMED" valueColor={GRN} accentColor={accentColor} frame={f} delay={108} />
        </div>
      </div>

      {/* Band 5: watermark — fixed height footer */}
      <div style={{ height: 80, padding: '0 80px 40px', display: 'flex', alignItems: 'center' }}>
        {showWatermark && (
          <div style={{ ...reveal(f, 118, 18) }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.1em' }}>PERIVIS MARKET INTELLIGENCE</div>
          </div>
        )}
      </div>

      <ProgressBar frame={f} total={totalFrames} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

// ── Root composition ──────────────────────────────────────────────
export const Comp7: React.FC<Comp7Props> = (props) => {
  const { accentColor, showWatermark, scenes } = props;
  const totalFrames = scenes.reduce((sum, s) => sum + s.durationFrames, 0);
  const sceneCount = scenes.length;

  let elapsed = 0;
  const sequences = scenes.map((scene, i) => {
    const from = elapsed;
    elapsed += scene.durationFrames;

    let content: React.ReactNode = null;
    if (scene.type === 'hero_number') {
      content = <SceneHeroNumber data={scene.data as HeroNumberData} accentColor={accentColor} totalFrames={totalFrames} idx={i} sceneCount={sceneCount} />;
    } else if (scene.type === 'text_statement') {
      content = <SceneTextStatement data={scene.data as TextStatementData} accentColor={accentColor} totalFrames={totalFrames} idx={i} sceneCount={sceneCount} />;
    } else if (scene.type === 'punch_card') {
      content = <ScenePunchCard data={scene.data as PunchCardData} accentColor={accentColor} showWatermark={showWatermark} totalFrames={totalFrames} idx={i} sceneCount={sceneCount} />;
    }

    return (
      <Sequence key={i} from={from} durationInFrames={scene.durationFrames}>
        {content}
      </Sequence>
    );
  });

  return <AbsoluteFill style={{ background: BG }}>{sequences}</AbsoluteFill>;
};