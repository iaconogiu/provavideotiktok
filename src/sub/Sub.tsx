import React, {useEffect, useState} from 'react';
import {AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import caps from './captions.json';

/** Il video caricato, un filo più scuro, con sottotitoli bianchi a pezzi che si accendono parola per parola. */
export const SUB_FPS = 30;
export const SUB_FRAMES = Math.round(47.7 * SUB_FPS);
type Cap = {start: number; end: number; words: {t: string; s: number}[]};
const CAPS = caps as Cap[];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOutBack = (t: number) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2;
const FONT = '"SubLilita", "Impact", sans-serif';

export const Sub: React.FC = () => {
  const [handle] = useState(() => delayRender('font Sub'));
  useEffect(() => {
    new FontFace('SubLilita', `url(${staticFile('sub/Lilita.woff2')})`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(handle));
  }, [handle]);
  const g = useCurrentFrame() / SUB_FPS;
  const cap = CAPS.find((c) => g >= Math.max(0, c.start) && g < c.end);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'brightness(0.72) contrast(1.05)'}}>
        <OffthreadVideo src={staticFile('sub/video.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)'}} />
      {cap && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 250}}>
          <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 18px', maxWidth: 520, fontFamily: FONT, fontSize: 70, lineHeight: 1.08, textAlign: 'center'}}>
            {cap.words.map((w, i) => {
              const t = g - w.s;
              const on = t >= -0.01;
              const p = clamp((t + 0.01) / 0.1);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    color: '#fff',
                    opacity: on ? 1 : 0.38,
                    transform: `scale(${on ? 0.85 + 0.15 * easeOutBack(p) : 0.92})`,
                    textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 0 24px rgba(0,0,0,0.6)',
                    letterSpacing: -1,
                  }}
                >
                  {w.t}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
