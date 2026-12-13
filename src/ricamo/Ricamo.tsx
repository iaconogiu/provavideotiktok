import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, random, staticFile, useCurrentFrame} from 'remotion';
import data from './captions.json';

/**
 * "Ricamo": le parole sono cucite a filo su un tessuto. Un punto dopo l'altro, come le cicatrici e i lividi
 * della canzone: il filo corre a punti, il tessuto cambia colore come un livido che guarisce,
 * la cicatrice si ricuce e poi diventa invisibile.
 */
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 57.75;
export const RICAMO_FRAMES = Math.round(DURATION * FPS);
type Cap = {start: number; end: number; words: {t: string; s: number}[]};
const CAPS = data.caps as Cap[];
const BEATS = data.beats as number[];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const prog = (g: number, a: number, b: number) => clamp((g - a) / (b - a));
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const beatPulse = (t: number, k = 8) => {
  let last = -10;
  for (const b of BEATS) {
    if (b <= t + 0.01) last = b;
    else break;
  }
  return Math.exp(-(t - last) * k);
};
const FONT = '"RicamoArchivo", "Impact", sans-serif';

type Sec = {from: number; fabric: string; thread: string; light: string; dark: string};
const SECS: Sec[] = [
  {from: 0, fabric: '#152a55', thread: '#F2E6C9', light: '#FFFFFF', dark: '#8d7f5c'},
  {from: 5.3, fabric: '#3d1a4d', thread: '#F4B63F', light: '#FFE9A8', dark: '#8a5a10'},
  {from: 14.6, fabric: '#103a36', thread: '#FF7A66', light: '#FFC2B6', dark: '#9c3226'},
  {from: 21.9, fabric: '#4a0f22', thread: '#F7D9DD', light: '#FFFFFF', dark: '#9a6b73'},
  {from: 29.3, fabric: '#262c18', thread: '#FFFFFF', light: '#FFFFFF', dark: '#8f9482'},
  {from: 38.0, fabric: '#18204a', thread: '#FFB347', light: '#FFE0A8', dark: '#9a5c10'},
  {from: 48.0, fabric: '#141418', thread: '#FF3B4E', light: '#FF9AA4', dark: '#8a1020'},
];
const secAt = (g: number) => SECS.filter((s) => g >= s.from).slice(-1)[0];

const useFonts = () => {
  const [handle] = useState(() => delayRender('font Ricamo'));
  useEffect(() => {
    new FontFace('RicamoArchivo', `url(${staticFile('ricamo/Archivo.woff2')})`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(handle));
  }, [handle]);
};

const capIdx = (first: string, n = 0) => CAPS.findIndex((c) => c.words[0].t === first.toUpperCase()) + n;
const IDX = {
  cicatrici: CAPS.findIndex((c) => c.words.map((w) => w.t).join(' ') === 'SOTTO CICATRICI'),
  invisibili: CAPS.findIndex((c) => c.words.map((w) => w.t).join(' ') === 'MA SONO INVISIBILI'),
  lividi: CAPS.findIndex((c) => c.words.map((w) => w.t).join(' ') === 'PIENA DI LIVIDI'),
  maschera: CAPS.findIndex((c) => c.words[0].t === 'MASCHERA'),
  strada: CAPS.findIndex((c) => c.words.map((w) => w.t).join(' ') === 'LUI RESTA IN STRADA'),
  simba: CAPS.length - 1,
};
void capIdx;

// righe: parole corte si uniscono alla successiva
const toRows = (ws: {t: string; s: number}[]) => {
  const rows: {t: string; s: number}[][] = [];
  let cur: {t: string; s: number}[] = [];
  for (const w of ws) {
    const len = [...cur, w].map((x) => x.t).join(' ').length;
    if (cur.length && (len > 9 || cur.length >= 2)) {
      rows.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) rows.push(cur);
  return rows;
};

const Fabric: React.FC<{g: number; sec: Sec; frame: number}> = ({g, sec}) => (
  <>
    <AbsoluteFill style={{background: sec.fabric}} />
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('ricamo/weave.png')})`, backgroundSize: '256px', mixBlendMode: 'multiply', opacity: 0.55}} />
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('ricamo/weave.png')})`, backgroundSize: '256px', mixBlendMode: 'screen', opacity: 0.1}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.07) 0%, rgba(0,0,0,0.5) 100%)'}} />
    {/* orlo cucito */}
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={34} y={34} width={W - 68} height={H - 68} rx={26} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={7} strokeDasharray="22 16" transform="translate(3 4)" />
      <rect x={34} y={34} width={W - 68} height={H - 68} rx={26} fill="none" stroke={sec.thread} strokeOpacity={0.8} strokeWidth={6} strokeDasharray="22 16" />
    </svg>
    <div style={{position: 'absolute', left: 78, top: 76, fontFamily: FONT, fontSize: 36, letterSpacing: 4, color: sec.thread, opacity: 0.75}}>22SIMBA</div>
  </>
);

const Rows: React.FC<{cap: Cap; g: number; sec: Sec; idx: number}> = ({cap, g, sec, idx}) => {
  const rows = toRows(cap.words);
  const maxChars = Math.max(...rows.map((r) => r.map((x) => x.t).join(' ').length));
  let size = Math.min(400, 920 / (maxChars * 0.86));
  while (rows.length * size * 1.1 > 1500) size *= 0.92;
  const lh = size * 1.12;
  const pulse = 1 + 0.018 * beatPulse(g);
  const invis = idx === IDX.invisibili;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, transform: `scale(${pulse})`, transformOrigin: '50% 50%'}}>
      <defs>
        <pattern id="satin" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(58)">
          <rect width={16} height={16} fill={sec.thread} />
          <rect y={0} width={16} height={6} fill={sec.light} opacity={0.6} />
          <rect y={11} width={16} height={2.5} fill={sec.dark} opacity={0.55} />
        </pattern>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feGaussianBlur stdDeviation={5} />
        </filter>
        <filter id="fuzz" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={3.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      {rows.map((row, ri) => {
        const cy = H / 2 + (ri - (rows.length - 1) / 2) * lh;
        const rot = (random(`rr${idx}-${ri}`) - 0.5) * 3;
        const dx = (random(`rx${idx}-${ri}`) - 0.5) * 30;
        const spans = (extra: (w: {t: string; s: number}, i: number) => React.SVGProps<SVGTSpanElement>) =>
          row.map((w, i) => {
            const t = g - w.s;
            const p = clamp((t + 0.01) / 0.1);
            const dy = t < -0.01 ? 0 : (1 - easeOutBack(p)) * -90;
            return (
              <tspan key={i} dy={i === 0 ? 0 : 0} {...extra(w, i)} style={{opacity: t < -0.01 ? 0 : 1, ...(extra(w, i).style || {})}} baselineShift={-dy}>
                {w.t}
                {i < row.length - 1 ? ' ' : ''}
              </tspan>
            );
          });
        const common = {x: W / 2 + dx, y: cy, textAnchor: 'middle' as const, dominantBaseline: 'central' as const, fontFamily: FONT, fontSize: size, letterSpacing: size * 0.02};
        const fade = (w: {t: string; s: number}) => (invis && w.t === 'INVISIBILI' ? 1 - 0.9 * prog(g, w.s + 0.1, w.s + 1.0) : 1);
        return (
          <g key={ri} transform={`rotate(${rot} ${W / 2} ${cy})`} filter="url(#fuzz)">
            <text {...common} fill="rgba(0,0,0,0.55)" transform="translate(9 14)" filter="url(#shadow)">
              {spans((w) => ({style: {opacity: fade(w)}}))}
            </text>
            <text {...common} fill="url(#satin)" stroke={sec.dark} strokeWidth={size * 0.06} strokeLinejoin="round" paintOrder="stroke">
              {spans((w) => ({style: {opacity: fade(w)}}))}
            </text>
            <text {...common} fill="none" stroke={sec.light} strokeOpacity={0.9} strokeWidth={3} strokeDasharray="9 9" strokeDashoffset={-g * 14}>
              {spans((w) => ({style: {opacity: fade(w)}}))}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── ricami extra legati alle frasi ──
const Scar: React.FC<{g: number; t0: number; t1: number; fadeOut?: boolean; sec: Sec}> = ({g, t0, t1, fadeOut, sec}) => {
  const n = 22;
  const grow = prog(g, t0, t1);
  const op = fadeOut ? 1 - 0.95 * prog(g, t0 + 0.3, t0 + 1.4) : 1;
  const y = 1500;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
      <path d={`M60 ${y} Q 300 ${y - 26} 540 ${y} T 1020 ${y}`} stroke="#d98f93" strokeWidth={34} strokeLinecap="round" fill="none" opacity={0.85} />
      <path d={`M60 ${y} Q 300 ${y - 26} 540 ${y} T 1020 ${y}`} stroke="#7a2230" strokeWidth={8} strokeLinecap="round" fill="none" />
      {Array.from({length: n}).map((_, i) => {
        const x = 90 + i * 43;
        if (i / n > grow) return null;
        return <path key={i} d={`M${x - 11} ${y - 34} L ${x + 11} ${y + 34} M${x + 11} ${y - 34} L ${x - 11} ${y + 34}`} stroke={sec.thread} strokeWidth={7} strokeLinecap="round" />;
      })}
    </svg>
  );
};
const Bruise: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const p = prog(g, t0, t0 + 0.7);
  return (
    <AbsoluteFill style={{opacity: p, mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: 80, top: 300, width: 900, height: 820, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,60,200,0.55) 0%, rgba(60,130,90,0.35) 45%, rgba(200,170,40,0.25) 70%, transparent 75%)', filter: 'blur(30px)'}} />
      <div style={{position: 'absolute', left: 380, top: 1000, width: 650, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(60,80,200,0.5) 0%, rgba(200,170,40,0.25) 60%, transparent 72%)', filter: 'blur(26px)'}} />
    </AbsoluteFill>
  );
};
const Mask: React.FC<{g: number; t0: number; sec: Sec}> = ({g, t0, sec}) => {
  const p = prog(g, t0, t0 + 0.2);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 0.5 * p}}>
      <ellipse cx={540} cy={680} rx={360} ry={500} fill="none" stroke={sec.thread} strokeWidth={10} strokeDasharray="22 16" />
      <path d="M300 600 Q 390 540 480 610 Q 390 650 300 600 Z M600 610 Q 690 540 780 600 Q 690 650 600 610 Z" fill="none" stroke={sec.thread} strokeWidth={10} strokeDasharray="14 12" />
      <path d="M380 920 Q 540 1010 700 920" fill="none" stroke={sec.thread} strokeWidth={10} strokeDasharray="14 12" />
    </svg>
  );
};
const Road: React.FC<{g: number; sec: Sec}> = ({g, sec}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 0.55}}>
    <path d="M440 1920 L 520 900 M 640 1920 L 560 900" stroke={sec.thread} strokeWidth={10} fill="none" />
    <path d="M540 1920 L 540 900" stroke={sec.thread} strokeWidth={12} strokeDasharray="60 70" strokeDashoffset={-g * 200} fill="none" />
  </svg>
);

export const Ricamo: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const g = frame / FPS;
  const sec = secAt(g);
  let idx = CAPS.findIndex((c) => g >= Math.max(0, c.start - 0.02) && g < c.end);
  const cap = idx >= 0 ? CAPS[idx] : null;
  const secStart = sec.from;
  const flash = 0.22 * Math.exp(-(g - secStart) * 12) * (g - secStart < 0.3 ? 1 : 0);
  const fin = idx === IDX.simba;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <Fabric g={g} sec={sec} frame={frame} />
      {idx === IDX.lividi && <Bruise g={g} t0={CAPS[idx].start} />}
      {idx === IDX.maschera && <Mask g={g} t0={CAPS[idx].start} sec={sec} />}
      {idx === IDX.strada && <Road g={g} sec={sec} />}
      {(idx === IDX.cicatrici || idx === IDX.invisibili) && <Scar g={g} t0={CAPS[IDX.cicatrici].start} t1={CAPS[IDX.cicatrici].start + 1.6} fadeOut={idx === IDX.invisibili} sec={sec} />}
      {cap && !fin && <Rows cap={cap} g={g} sec={sec} idx={idx} />}
      {fin && cap && <Rows cap={{...cap, words: [{t: '22SIMBA', s: cap.start}]}} g={g} sec={sec} idx={idx} />}
      <AbsoluteFill style={{background: sec.thread, opacity: flash, pointerEvents: 'none'}} />
      <Audio src={staticFile('ricamo/audio.m4a')} />
    </AbsoluteFill>
  );
};
