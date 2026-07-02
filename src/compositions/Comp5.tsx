// src/compositions/Comp5.tsx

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

function fu(frame: number, delay: number, dur = 16): React.CSSProperties {
  const f = frame - delay;
  return {
    opacity: ci(f, 0, dur),
    transform: `translateY(${ci(f, 0, dur, 24, 0)}px)`,
  };
}

// ── shared atoms ─────────────────────────────────────────────────
const Pill: React.FC<{ text: string; color: string }> = ({ text, color }) => (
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

const TakeCard: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => (
  <div style={{ background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${color}`, borderRadius: 14, padding: '24px 28px' }}>
    <div style={{ fontFamily: SANS, fontSize: 32, color: GRY, lineHeight: 1.6 }}>{children}</div>
  </div>
);

const ProgressBar: React.FC<{ frame: number; total: number }> = ({ frame, total }) => (
  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, zIndex: 200, background: 'rgba(255,255,255,0.06)' }}>
    <div style={{ height: '100%', width: `${(frame / (total - 1)) * 100}%`, background: `linear-gradient(90deg, ${GRN}, ${BG})`, borderRadius: '0 2px 2px 0' }} />
  </div>
);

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

export interface Comp5Props {
  archetype: 'A' | 'B' | 'C' | 'D';
  accentColor: string;
  fps: number;
  showWatermark: boolean;
  scenes: Scene[];
}

export const defaultProps: Comp5Props = {
  archetype: 'A',
  accentColor: '#c8441a',
  fps: 30,
  showWatermark: true,
  scenes: [
    {
      type: 'hero_number',
      durationFrames: 90,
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

// ── Scene: hero_number ────────────────────────────────────────────
const SceneHeroNumber: React.FC<{ data: HeroNumberData; accentColor: string; totalFrames: number }> = ({ data, accentColor, totalFrames }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);
  const valS  = ci(f, 22, 46, 0.5, 1);
  const valO  = ci(f, 22, 42);
  const changeColor = data.isPositive ? GRN : RED;

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 30% 55%, ${accentColor}18, transparent 44%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text={data.source} color={accentColor} />
      </div>
      <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ padding: '20px 80px 0', ...fu(f, 12) }}>
        <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: WHT, lineHeight: 1.1 }}>
          {data.headline}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 80px' }}>
        <div style={{ opacity: valO, transform: `scale(${valS})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', background: `${accentColor}14`, border: `3px solid ${accentColor}`, borderRadius: 18, padding: '28px 40px', gap: 10 }}>
            <div style={{ fontFamily: MONO, fontSize: 24, color: accentColor, letterSpacing: '0.1em' }}>{data.heroLabel.toUpperCase()}</div>
            <div style={{ fontFamily: MONO, fontSize: 100, fontWeight: 700, color: WHT, lineHeight: 1, letterSpacing: '-0.04em' }}>
              {data.heroValue}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 38, fontWeight: 700, color: changeColor }}>
              {data.changePercent}
            </div>
          </div>
        </div>
      </div>

      <ProgressBar frame={f} total={totalFrames} />
    </AbsoluteFill>
  );
};

// ── Scene: text_statement ─────────────────────────────────────────
const SceneTextStatement: React.FC<{ data: TextStatementData; accentColor: string; totalFrames: number }> = ({ data, accentColor, totalFrames }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 180);

  return (
    <AbsoluteFill style={{ background: BG, flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 70% 30%, ${accentColor}10, transparent 42%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '80px 80px 0', ...fu(f, 0) }}>
        <Pill text="KEY TAKEAWAYS" color={accentColor} />
      </div>
      <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginLeft: 80, marginTop: 20 }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28, padding: '0 80px' }}>
        {data.lines.map((line, i) => {
          const delay = 20 + i * 22;
          return (
            <div key={i} style={{ ...fu(f, delay), display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 14, height: 14, borderRadius: 7, background: accentColor, flexShrink: 0 }} />
              <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 600, color: WHT, lineHeight: 1.3 }}>
                {line}
              </div>
            </div>
          );
        })}
      </div>

      <ProgressBar frame={f} total={totalFrames} />
    </AbsoluteFill>
  );
};

// ── Scene: punch_card ──────────────────────────────────────────────
const ScenePunchCard: React.FC<{ data: PunchCardData; accentColor: string; showWatermark: boolean; totalFrames: number }> = ({ data, accentColor, showWatermark, totalFrames }) => {
  const f = useCurrentFrame();
  const lineW = ci(f, 4, 32, 0, 240);
  const bigO  = ci(f, 14, 38);
  const bigY  = ci(f, 14, 38, 32, 0);

  return (
    <AbsoluteFill style={{ background: BG, padding: '80px', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${accentColor}14, transparent 44%)`, pointerEvents: 'none' }} />

      {data.ticker && (
        <div style={{ ...fu(f, 0), marginBottom: 18 }}>
          <Pill text={data.ticker} color={accentColor} />
        </div>
      )}
      <div style={{ width: lineW, height: 4, background: accentColor, borderRadius: 2, marginBottom: 28 }} />

      <div style={{ opacity: bigO, transform: `translateY(${bigY}px)`, marginBottom: 30 }}>
        <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 800, color: WHT, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
          {data.line1}
        </div>
      </div>

      <div style={{ ...fu(f, 40) }}>
        <TakeCard color={accentColor}>{data.line2}</TakeCard>
      </div>

      {showWatermark && (
        <div style={{ ...fu(f, 70), marginTop: 24 }}>
          <div style={{ fontFamily: MONO, fontSize: 22, color: DIM, letterSpacing: '0.1em' }}>PERIVIS MARKET INTELLIGENCE</div>
        </div>
      )}

      <ProgressBar frame={f} total={totalFrames} />
    </AbsoluteFill>
  );
};

// ── Root composition ──────────────────────────────────────────────
export const Comp5: React.FC<Comp5Props> = (props) => {
  const { accentColor, showWatermark, scenes } = props;
  const totalFrames = scenes.reduce((sum, s) => sum + s.durationFrames, 0);

  let elapsed = 0;
  const sequences = scenes.map((scene, i) => {
    const from = elapsed;
    elapsed += scene.durationFrames;

    let content: React.ReactNode = null;
    if (scene.type === 'hero_number') {
      content = <SceneHeroNumber data={scene.data as HeroNumberData} accentColor={accentColor} totalFrames={totalFrames} />;
    } else if (scene.type === 'text_statement') {
      content = <SceneTextStatement data={scene.data as TextStatementData} accentColor={accentColor} totalFrames={totalFrames} />;
    } else if (scene.type === 'punch_card') {
      content = <ScenePunchCard data={scene.data as PunchCardData} accentColor={accentColor} showWatermark={showWatermark} totalFrames={totalFrames} />;
    }

    return (
      <Sequence key={i} from={from} durationInFrames={scene.durationFrames}>
        {content}
      </Sequence>
    );
  });

  return <AbsoluteFill style={{ background: BG }}>{sequences}</AbsoluteFill>;
};