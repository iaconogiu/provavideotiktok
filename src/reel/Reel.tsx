import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, cancelRender} from 'remotion';
import {DUR, Engine, FPS} from './engine';

export const REEL_FPS = FPS;
export const REEL_FRAMES = DUR * FPS;
export const REEL_W = 1080;
export const REEL_H = 1920;

/** Reel di 15 s su "Se la vive come non bastasse…": tutto disegnato in WebGL2, vedi engine.ts */
export const Reel: React.FC = () => {
  const f = useCurrentFrame(), cv = useRef<HTMLCanvasElement>(null), en = useRef<Promise<Engine> | null>(null);
  const [h0] = useState(() => delayRender('motore', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    en.current ??= (async () => { const e = new Engine(cv.current!, staticFile); await e.init(); return e; })();
    const h = delayRender('fotogramma ' + f, {timeoutInMilliseconds: 120000});
    en.current.then((e) => e.frame(f)).then(() => { continueRender(h); continueRender(h0); }).catch(cancelRender);
  }, [f, h0]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <canvas ref={cv} width={REEL_W} height={REEL_H} style={{width: '100%', height: '100%'}} />
      <Audio src={staticFile('reel/audio.m4a')} />
    </AbsoluteFill>
  );
};
