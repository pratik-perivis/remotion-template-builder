// src/entries/comp5.tsx

import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import { Comp5, defaultProps, type Comp5Props } from '../compositions/Comp5';

const inputProps: Comp5Props = (window as any).__REMOTION_PROPS__ ?? defaultProps;

const totalFrames = inputProps.scenes.reduce(
  (sum: number, s: { durationFrames: number }) => sum + s.durationFrames,
  0
);

const App = () => {
  const playerRef = useRef<PlayerRef>(null);
  useEffect(() => {
    setTimeout(() => {
      playerRef.current?.play();
    }, 100);
  }, []);
  return (
    <div className="preview-shell">
      <Player
        ref={playerRef}
        component={Comp5}
        inputProps={inputProps}
        durationInFrames={totalFrames}
        fps={inputProps.fps ?? 30}
        compositionWidth={1080}
        compositionHeight={1920}
        loop
        initiallyMuted
        controls={false}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);