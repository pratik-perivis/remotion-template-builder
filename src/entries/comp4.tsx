import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import { Comp4 } from '../compositions/Comp4';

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
        component={Comp4}
        durationInFrames={1050}
        fps={30}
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
