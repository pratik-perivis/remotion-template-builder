// src/compositions/Comp6.tsx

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

function fu(frame: number, delay: number, dur = 12): React.CSSProperties {
  const f = frame - delay;
  return {
    opacity: ci(f, 0, dur),
    transform: `translateY(${ci(f, 0, dur, 18, 0)}px)`,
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

export interface Comp6Props {
  archetype: 'A' | 'B' | 'C' | 'D';
  accentColor: string;
  fps: number;
  showWatermark: boolean;
  scenes: Scene[];
}

export const defaultProps: Comp6Props = {
  archetype: 'A',
  accentColor: '#c8441a',
  fps: 30,
  showWatermark: true,
  scenes: [
    {
      type: 'hero_number',
      durationFrames: 75,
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
    borderRadius: 8, padding: '8px 20px',
  }}>
    <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: '0.1em', color, textTransform: 'uppercase' as const }}>
      {text}
    </span>
  </div>
);

// Persistent index strip — shows which scene out of total, anchors continuity across cuts
const SceneIndex: React.FC<{ current: number; total: number; accentColor: string }> = ({ current, total, accentColor }) => (
  <div style={{ position: 'absolute', top: 36, right: 80, display: 'flex', gap: 8, zIndex: 50 }}>
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} style={{
        width: i === current ? 28 : 10, height: 6, borderRadius: 3,
        background: i === current ? accentColor : LINE,
        transition: 'none',
      }} />
    ))}
  </div>
);

const ProgressBar: React.FC<{ frame: number; total: number; accentColor: string }> = ({ frame, total, accentColor }) => (
  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 5, zIndex: 200, background: 'rgba(255,255,255,0.06)' }}>
    <div style={{ height: '100%', width: `${(frame / (total - 1)) * 100}%`, background: `linear-gradient(90deg, ${accentColor}, ${GRN})`, borderRadius: '0 3px 3px 0' }} />
  </div>
);

// Background texture so scenes never feel like flat empty space
const GridBackdrop: React.FC<{ accentColor: string; frame: number }> = ({ accentColor, frame }) => (
  <>
    <div style={{
      position: 'absolute', inset: 0,
      backgroundImage: `linear-gradient(${accentColor}0c 1px, transparent 1px), linear-gradient(90deg, ${accentColor}0c 1px, transparent 1px)`,
      backgroundSize: '56px 56px',
      opacity: ci(frame, 0, 24, 0, 0.6),
    }} />
    <div style={{
      position: 'absolute', inset: 0,
      background: `radial-gradient(ellipse at 22% 18%, ${accentColor}1c, transparent 46%), radial-gradient(ellipse at 85% 80%, ${accentColor}14, transparent 40%)`,
      pointerEvents: 'none',
    }} />
  </>
);

// ── Scene: hero_number — denser, with supporting stat row ────────
const SceneHeroNumber: React.FC<{ data: HeroNumberData; accentColor: string; totalFrames: number; idx: number; sceneCount: number }> =
  ({ data, accentColor, totalFrames, idx, sceneCount }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 2, 20, 0, 180);
  const valS  = ci(f, 8, 28, 0.6, 1);
  const valO  = ci(f, 8, 24);
  const changeColor = data.isPositive ? GRN : RED;
  const arrow = data.isPositive ? '▲' : '▼';

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <GridBackdrop accentColor={accentColor} frame={f} />
      <SceneIndex current={idx} total={sceneCount} accentColor={accentColor} />

      <div style={{ padding: '72px 80px 0', ...fu(f, 0, 10) }}>
        <Pill text={data.source} color={accentColor} />
      </div>
      <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginLeft: 80, marginTop: 16 }} />

      <div style={{ padding: '18px 80px 0', ...fu(f, 6, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 52, fontWeight: 700, color: WHT, lineHeight: 1.12, maxWidth: 880 }}>
          {data.headline}
        </div>
      </div>

      {/* Hero stat block — left aligned, filled with a secondary readout to its right */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 80px', gap: 36 }}>
        <div style={{ opacity: valO, transform: `scale(${valS})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', background: `${accentColor}16`, border: `3px solid ${accentColor}`, borderRadius: 18, padding: '26px 36px', gap: 8, minWidth: 420 }}>
            <div style={{ fontFamily: MONO, fontSize: 20, color: accentColor, letterSpacing: '0.12em' }}>{data.heroLabel.toUpperCase()}</div>
            <div style={{ fontFamily: MONO, fontSize: 92, fontWeight: 700, color: WHT, lineHeight: 1, letterSpacing: '-0.03em' }}>
              {data.heroValue}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontFamily: MONO, fontSize: 18, color: changeColor }}>{arrow}</span>
              <span style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, color: changeColor }}>{data.changePercent}</span>
              <span style={{ fontFamily: MONO, fontSize: 16, color: DIM }}>vs prior period</span>
            </div>
          </div>
        </div>

        {/* Supporting readout panel — fills the right side instead of leaving it blank */}
        <div style={{ ...fu(f, 20, 14), display: 'flex', flexDirection: 'column', gap: 14, flex: 1, maxWidth: 320 }}>
          <div style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontFamily: MONO, fontSize: 16, color: DIM, letterSpacing: '0.08em' }}>STATUS</div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: data.isPositive ? GRN : RED, fontWeight: 700, marginTop: 4 }}>
              {data.isPositive ? 'POSITIVE' : 'NEGATIVE'}
            </div>
          </div>
          <div style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontFamily: MONO, fontSize: 16, color: DIM, letterSpacing: '0.08em' }}>SOURCE</div>
            <div style={{ fontFamily: SANS, fontSize: 18, color: WHT, marginTop: 4 }}>{data.source}</div>
          </div>
        </div>
      </div>

      <ProgressBar frame={f} total={totalFrames} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

// ── Scene: text_statement — numbered list, side rail, no dead centre ──
const SceneTextStatement: React.FC<{ data: TextStatementData; accentColor: string; totalFrames: number; idx: number; sceneCount: number }> =
  ({ data, accentColor, totalFrames, idx, sceneCount }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 2, 20, 0, 180);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <GridBackdrop accentColor={accentColor} frame={f} />
      <SceneIndex current={idx} total={sceneCount} accentColor={accentColor} />

      <div style={{ padding: '72px 80px 0', ...fu(f, 0, 10) }}>
        <Pill text="KEY TAKEAWAYS" color={accentColor} />
      </div>
      <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginLeft: 80, marginTop: 16 }} />

      {/* Numbered cards, top-aligned, filling width with a left index rail */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '32px 80px 0' }}>
        {data.lines.map((line, i) => {
          const delay = 14 + i * 14;
          const numO = ci(f, delay, delay + 10);
          return (
            <div key={i} style={{ ...fu(f, delay, 14), display: 'flex', alignItems: 'stretch', gap: 22 }}>
              <div style={{
                width: 58, height: 58, borderRadius: 12, flexShrink: 0,
                background: `${accentColor}1a`, border: `2px solid ${accentColor}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: numO,
              }}>
                <span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: accentColor }}>{i + 1}</span>
              </div>
              <div style={{
                flex: 1, background: CARD, border: `1px solid ${LINE}`, borderRadius: 12,
                padding: '16px 24px', display: 'flex', alignItems: 'center',
              }}>
                <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 600, color: WHT, lineHeight: 1.25 }}>
                  {line}
                </div>
              </div>
            </div>
          );
        })}

        {/* Fill remaining vertical space with a compact summary strip instead of blank area */}
        <div style={{ ...fu(f, 14 + data.lines.length * 14 + 10, 14), flex: 1, display: 'flex', alignItems: 'flex-end', paddingBottom: 36 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', opacity: 0.7 }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: accentColor }} />
            <span style={{ fontFamily: MONO, fontSize: 18, color: DIM, letterSpacing: '0.08em' }}>
              {data.lines.length} KEY POINTS FROM THIS REPORT
            </span>
          </div>
        </div>
      </div>

      <ProgressBar frame={f} total={totalFrames} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

// ── Scene: punch_card — metric strip + takeaway, no blank ending ──
const ScenePunchCard: React.FC<{ data: PunchCardData; accentColor: string; showWatermark: boolean; totalFrames: number; idx: number; sceneCount: number }> =
  ({ data, accentColor, showWatermark, totalFrames, idx, sceneCount }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 2, 20, 0, 220);
  const bigO  = ci(f, 6, 22);
  const bigY  = ci(f, 6, 22, 24, 0);

  return (
    <AbsoluteFill style={{ background: BG, padding: '72px 80px', flexDirection: 'column', justifyContent: 'center' }}>
      <GridBackdrop accentColor={accentColor} frame={f} />
      <SceneIndex current={idx} total={sceneCount} accentColor={accentColor} />

      {data.ticker && (
        <div style={{ ...fu(f, 0, 10), marginBottom: 16 }}>
          <Pill text={data.ticker} color={accentColor} />
        </div>
      )}
      <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginBottom: 24 }} />

      <div style={{ opacity: bigO, transform: `translateY(${bigY}px)`, marginBottom: 22 }}>
        <div style={{ fontFamily: SANS, fontSize: 54, fontWeight: 800, color: WHT, lineHeight: 1.14, letterSpacing: '-0.02em' }}>
          {data.line1}
        </div>
      </div>

      <div style={{ ...fu(f, 18, 12), marginBottom: 24 }}>
        <div style={{ background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${accentColor}`, borderRadius: 14, padding: '22px 28px' }}>
          <div style={{ fontFamily: SANS, fontSize: 30, color: GRY, lineHeight: 1.5 }}>{data.line2}</div>
        </div>
      </div>

      {/* Metric strip fills the lower area instead of trailing into empty space */}
      <div style={{ ...fu(f, 32, 12), display: 'flex', gap: 16 }}>
        {[
          { label: 'TICKER', value: data.ticker || '—' },
          { label: 'SIGNAL', value: 'TRACKED' },
          { label: 'PERIVIS', value: 'INTELLIGENCE' },
        ].map((m, i) => (
          <div key={i} style={{ flex: 1, background: CARD, border: `1px solid ${LINE}`, borderRadius: 10, padding: '14px 18px' }}>
            <div style={{ fontFamily: MONO, fontSize: 14, color: DIM, letterSpacing: '0.1em' }}>{m.label}</div>
            <div style={{ fontFamily: MONO, fontSize: 20, color: accentColor, fontWeight: 700, marginTop: 4 }}>{m.value}</div>
          </div>
        ))}
      </div>

      {showWatermark && (
        <div style={{ ...fu(f, 46, 12), marginTop: 24 }}>
          <div style={{ fontFamily: MONO, fontSize: 20, color: DIM, letterSpacing: '0.1em' }}>PERIVIS MARKET INTELLIGENCE</div>
        </div>
      )}

      <ProgressBar frame={f} total={totalFrames} accentColor={accentColor} />
    </AbsoluteFill>
  );
};

// ── Root composition ──────────────────────────────────────────────
export const Comp6: React.FC<Comp6Props> = (props) => {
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