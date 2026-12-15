import React, {useEffect, useState} from 'react';
import {AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

/** Il video dato, appena più scuro, con il testo che scorre a tempo: verso corrente grande, parola attiva che si accende in oro. */
export const FPS = 60;
export const W = 576;
export const H = 1024;
export const SCROLL2_FRAMES = Math.round(25.83 * FPS);
type Word = {t: string; s: number};
const LINES = data.lines as {words: Word[]}[];
const BEATS = data.beats as number[];
const FONT_FILE = 'scroll2/shrikhand.woff2';
const FONT = '"Scroll2Shri", "Impact", sans-serif';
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
    const rows = Math.ceil((chars * 0.5 * s) / 500);
    if (rows * s * 1.12 <= 190) return {size: s, rows};
  }
  return {size: 40, rows: 3};
};

const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
};

const LineView: React.FC<{i: number; g: number}> = ({i, g}) => {
  const {size} = sizeFor(i);
  const ws = LINES[i].words;
  const stroke = `${size * 0.05}px rgba(0,0,0,0.5)`;
  const base: React.CSSProperties = {fontFamily: FONT, fontSize: size, lineHeight: 1.12, WebkitTextStroke: stroke, paintOrder: 'stroke fill'};
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.34}px`, width: 520, textAlign: 'center', ...base}}>
      {ws.map((w, k) => {
        const next = ws[k + 1] ? ws[k + 1].s : w.s + 0.6;
        const dur = Math.min(0.55, Math.max(0.18, next - w.s));
        const p = smooth((g - w.s) / dur); // 0→1: onda che corre sulla parola
        const rest = smooth((g - (w.s + dur)) / 0.45); // dopo: l'oro sfuma nel bianco
        const bump = Math.sin(Math.PI * clamp((g - w.s) / (dur + 0.4))) * 0.09;
        const lit = smooth((g - w.s + 0.12) / 0.2); // la parola "si sveglia" appena prima
        const edge = p * 130 - 15;
        return (
          <span key={k} style={{position: 'relative', display: 'inline-block', transform: `scale(${0.96 + 0.04 * lit + bump})`, transformOrigin: '50% 70%'}}>
            <span style={{...base, color: '#fff', opacity: 0.5 + 0.5 * Math.max(lit * 0.4, rest), textShadow: '0 3px 0 rgba(0,0,0,0.5), 0 0 16px rgba(0,0,0,0.5)'}}>{w.t}</span>
            <span
              aria-hidden
              style={{
                ...base,
                position: 'absolute',
                left: 0,
                top: 0,
                color: GOLD,
                opacity: 1 - rest,
                WebkitMaskImage: `linear-gradient(90deg, #000 ${edge - 20}%, transparent ${edge}%)`,
                maskImage: `linear-gradient(90deg, #000 ${edge - 20}%, transparent ${edge}%)`,
                textShadow: `0 0 22px rgba(255,201,60,${0.85 * (1 - rest)})`,
              }}
            >
              {w.t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const Scroll2: React.FC = () => {
  const [handle] = useState(() => delayRender('font Scroll'));
  useEffect(() => {
    new FontFace('Scroll2Shri', `url(${staticFile(FONT_FILE)})`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const g = frame / FPS;
  // posizione di scorrimento continua: ogni verso scivola dentro con una curva morbida (smootherstep) un attimo prima che inizi
  let pos = 0;
  for (let k = 1; k < LINES.length; k++) pos += smooth((g - (lineStart(k) - 0.28)) / 0.8);
  const pulse = 1 + 0.008 * beatPulse(g, 7);
  const anchorY = 700;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: 'brightness(0.88) contrast(1.04) saturate(1.05)'}}>
        <OffthreadVideo volume={(f) => 1 - smooth((f / FPS - 25.05) / 0.78)} src={staticFile('scroll2/video.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.5) 100%)'}} />
      {LINES.map((_, i) => {
        const d = i - pos;
        if (Math.abs(d) > 2.3) return null;
        const a = Math.abs(d);
        const scale = 0.56 + 0.44 * Math.exp(-a * a * 1.6) + 0.0 * a;
        const op = Math.max(0, 0.36 + 0.64 * Math.exp(-a * a * 2.2)) * (a > 1.6 ? Math.max(0, 1 - (a - 1.6) / 0.6) : 1);
        const y = anchorY + d * 245;
        return (
          <div key={i} style={{position: 'absolute', left: 0, width: W, top: y, transform: `translateY(-50%) scale(${scale * pulse})`, opacity: op, display: 'flex', justifyContent: 'center'}}>
            <LineView i={i} g={g} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 26, top: 24, fontFamily: FONT, fontSize: 30, color: GOLD, letterSpacing: 2, textShadow: '0 2px 0 rgba(0,0,0,0.6)', WebkitTextStroke: '1.5px rgba(0,0,0,0.5)', paintOrder: 'stroke fill'}}>22SIMBA</div>
    </AbsoluteFill>
  );
};
