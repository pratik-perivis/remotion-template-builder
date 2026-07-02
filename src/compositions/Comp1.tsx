import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

export const Comp1: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: '#0a0c0f',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          opacity,
          color: '#c8441a',
          fontSize: 80,
          fontFamily: 'IBM Plex Mono, monospace',
          fontWeight: 700,
        }}
      >
        {frame}
      </div>
    </AbsoluteFill>
  );
};
