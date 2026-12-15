import React, {useEffect, useState} from 'react';
import {AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

/** Il video dato, appena più scuro, con il testo che scorre a tempo: verso corrente grande, parola attiva che si accende in oro. */
export const FPS = 30;
export const W = 576;
export const H = 1024;
export const SCROLL_FRAMES = Math.round(33.3 * FPS);
type Word = {t: string; s: number};
const LINES = data.lines as {words: Word[]}[];
const BEATS = data.beats as number[];
const FONT_FILE = 'scroll/rubik-spray-paint.woff2';
const FONT = '"ScrollSpray", "Impact", sans-serif';
const GOLD = '#FFC93C';
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const beatPulse = (t: number, k = 9) => {
  let last = -10;
  for (const b of BEATS) {
    if (b <= t + 0.01) last = b;
    else break;
  }
  return Math.exp(-(t - last) * k);
};
const lineStart = (i: number) => LINES[i].words[0].s;

// dimensione per verso (in px su 576 di larghezza): al massimo 3 righe
const sizeFor = (i: number) => {
  const chars = LINES[i].words.map((w) => w.t).join(' ').length;
  for (let s = 78; s >= 40; s -= 2) {
    const rows = Math.ceil((chars * 0.56 * s) / 500);
    if (rows * s * 1.12 <= 190) return {size: s, rows};
  }
  return {size: 40, rows: 3};
};

const LineView: React.FC<{i: number; g: number}> = ({i, g}) => {
  const {size} = sizeFor(i);
  const ws = LINES[i].words;
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.45}px`, width: 520, fontFamily: FONT, fontSize: size, lineHeight: 1.12, textAlign: 'center'}}>
      {ws.map((w, k) => {
        const t = g - w.s;
        const next = ws[k + 1] ? ws[k + 1].s : Infinity;
        const sung = t >= -0.005;
        const active = sung && g < Math.max(next, w.s + 0.3);
        const p = clamp((t + 0.005) / 0.12);
        const sc = sung ? (active ? 1 + 0.1 * easeOutBack(p) : 1) : 0.94;
        return (
          <span
            key={k}
            style={{
              display: 'inline-block',
              color: active ? GOLD : '#fff',
              opacity: sung ? 1 : 0.5,
              transform: `scale(${sc}) translateY(${active ? -4 * (1 - p) * 0 - 3 : 0}px)`,
              textShadow: active
                ? `0 3px 0 rgba(0,0,0,0.6), 0 0 18px rgba(255,201,60,0.75)`
                : `0 3px 0 rgba(0,0,0,0.6), 0 0 14px rgba(0,0,0,0.55)`,
              WebkitTextStroke: `${size * 0.045}px rgba(0,0,0,0.55)`,
              paintOrder: 'stroke fill',
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

export const Scroll: React.FC = () => {
  const [handle] = useState(() => delayRender('font Scroll'));
  useEffect(() => {
    new FontFace('ScrollSpray', `url(${staticFile(FONT_FILE)})`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const g = frame / FPS;
  // verso corrente = ultimo il cui primo word è iniziato (con un attimo di anticipo)
  let cur = 0;
  for (let i = 0; i < LINES.length; i++) if (lineStart(i) <= g + 0.05) cur = i;
  const tr = cur === 0 ? 1 : clamp((g + 0.05 - lineStart(cur)) / 0.28);
  const pos = cur === 0 ? 0 : cur - 1 + easeOutCubic(tr);
  const pulse = 1 + 0.012 * beatPulse(g);
  const anchorY = 700;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: 'brightness(0.8) contrast(1.04) saturate(1.05)'}}>
        <OffthreadVideo src={staticFile('scroll/video.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.5) 100%)'}} />
      {LINES.map((_, i) => {
        const d = i - pos;
        if (Math.abs(d) > 2.2) return null;
        const a = Math.abs(d);
        const scale = a < 1 ? 1 - 0.42 * a : 0.58 - 0.12 * (a - 1);
        const op = a < 1 ? 1 - 0.62 * a : 0.38 * (1 - (a - 1) * 0.9);
        const y = anchorY + d * 215;
        return (
          <div key={i} style={{position: 'absolute', left: 0, width: W, top: y, transform: `translateY(-50%) scale(${scale * pulse})`, opacity: Math.max(0, op), display: 'flex', justifyContent: 'center'}}>
            <LineView i={i} g={g} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 26, top: 24, fontFamily: FONT, fontSize: 30, color: GOLD, letterSpacing: 2, textShadow: '0 2px 0 rgba(0,0,0,0.6)', WebkitTextStroke: '1.5px rgba(0,0,0,0.5)', paintOrder: 'stroke fill'}}>22SIMBA</div>
    </AbsoluteFill>
  );
};
