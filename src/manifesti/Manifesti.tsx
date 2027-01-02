import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {DUR, Engine, FPS, H, W} from './engine';

export const MANIFESTI = {durationInFrames: DUR * FPS, fps: FPS, width: W, height: H};

/** "Gioco tutto": muro di manifesti strappati, solo parole. Tutto il disegno è in posters.ts */
export const Manifesti: React.FC = () => {
  const f = useCurrentFrame(), cv = useRef<HTMLCanvasElement>(null), en = useRef<Promise<Engine> | null>(null);
  const [h0] = useState(() => delayRender('motore', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    en.current ??= (async () => { const e = new Engine(cv.current!, staticFile); await e.init(); return e; })();
    const h = delayRender('fotogramma ' + f, {timeoutInMilliseconds: 120000});
    en.current.then((e) => e.frame(f)).then(() => { continueRender(h); continueRender(h0); }).catch(cancelRender);
  }, [f, h0]);
  return (
    <AbsoluteFill style={{background: '#1f1d1d'}}>
      <canvas ref={cv} width={W} height={H} style={{width: '100%', height: '100%'}} />
      <Audio src={staticFile('manifesti/audio.m4a')} />
    </AbsoluteFill>
  );
};
