import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, random, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

/**
 * Reel "sillabe": una sola parola alla volta, spezzata in sillabe che scattano sulla voce,
 * lettere gialle/nere/lime giganti con bordo "ondulato", campi di colore pieni che cambiano a ogni frase.
 * Stile del reel di riferimento (viola/giallo), rivisitato per 22simba: notte, club, demoni, pupille, melodie.
 */

export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const DURATION = data.duration + 0.2;
export const SIMBA_FRAMES = Math.round(DURATION * FPS);
type Syl = {t: string; s: number};
type Word = {w: string; line: number; start: number; end: number; syl: Syl[]};
const WORDS = data.words as Word[];
const BEATS = data.beats as number[];
const SIGN_AT = 24.0;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const prog = (g: number, a: number, b: number) => clamp((g - a) / (b - a));
const easeOutBack = (t: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const beatPulse = (t: number, k = 9) => {
  let last = -10;
  for (const b of BEATS) {
    if (b <= t + 0.01) last = b;
    else break;
  }
  return Math.exp(-(t - last) * k);
};
const lastBeat = (t: number) => BEATS.filter((b) => b <= t + 0.01).length;
const lineStart = (l: number) => WORDS.find((w) => w.line === l)!.start;
const wordStart = (txt: string, line: number) => WORDS.find((w) => w.line === line && w.w === txt)!.start;

const FONT = '"SimbaLilita", "Impact", sans-serif';
const useFonts = () => {
  const [handle] = useState(() => delayRender('font Simba'));
  useEffect(() => {
    new FontFace('SimbaLilita', `url(${staticFile('simba/Lilita.woff2')})`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(handle));
  }, [handle]);
};

const P = {
  violet: '#5B00F5',
  yellow: '#FFE44D',
  red: '#FF2438',
  ink: '#0B0B10',
  lime: '#C6FF2E',
  pink: '#FF7AD9',
  deepViolet: '#1A0840',
  blue: '#1636FF',
  night: '#070A2A',
  cream: '#F5F0E0',
  white: '#FFFFFF',
  hell: '#E0102A',
};

type Theme = {bg: string; fg: string; sh: string};

// ───────────── sfondi (uno per frase) ─────────────
const Stripes: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill
    style={{
      background: 'repeating-linear-gradient(-35deg, rgba(255,255,255,0.08) 0 100px, transparent 100px 200px)',
      backgroundPosition: `${g * 220}px 0`,
    }}
  />
);

const SpeedLines: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 16}).map((_, i) => {
      const sp = 1.2 + random(`sp${i}`) * 2.2;
      const x = 2400 - (((g * sp + random(`sx${i}`)) % 1) * 3200);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: 40 + random(`sy${i}`) * 1000,
            left: x,
            width: 400 + random(`sw${i}`) * 700,
            height: 10 + random(`sh${i}`) * 14,
            background: 'rgba(11,11,16,0.28)',
            borderRadius: 8,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const Rays: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill
    style={{
      background: `repeating-conic-gradient(from ${g * 25}deg at 50% 50%, rgba(198,255,46,0.14) 0deg 9deg, transparent 9deg 30deg)`,
    }}
  />
);

const Dots: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill
    style={{
      backgroundImage: 'radial-gradient(circle, rgba(26,8,64,0.2) 9px, transparent 10px)',
      backgroundSize: '70px 70px',
      backgroundPosition: `${g * 90}px ${g * 60}px`,
    }}
  />
);

const Moon: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const p = easeInOut(prog(g, t0, t0 + 1.2));
  return (
    <AbsoluteFill>
      {Array.from({length: 46}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: random(`st${i}`) * 1900,
            top: random(`sty${i}`) * 700,
            width: 5 + random(`sts${i}`) * 7,
            height: 5 + random(`sts${i}`) * 7,
            borderRadius: 99,
            background: P.cream,
            opacity: 0.35 + 0.65 * Math.abs(Math.sin(g * 3 + i)),
          }}
        />
      ))}
      <div style={{position: 'absolute', left: 1420, top: 760 - p * 560, width: 260, height: 260}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 999, background: P.cream, boxShadow: `0 0 120px ${P.cream}66`}} />
        <div style={{position: 'absolute', left: 70, top: -26, width: 240, height: 240, borderRadius: 999, background: P.night}} />
      </div>
    </AbsoluteFill>
  );
};

const Horns: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const t = g - t0;
  if (t < 0) return null;
  const sc = 0.2 + 0.8 * easeOutBack(clamp(t / 0.16));
  return (
    <div style={{position: 'absolute', left: 560, top: 20, width: 800, height: 360, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <svg width={800} height={360} viewBox="0 0 800 360">
        <path d="M120 360 C 40 250 60 110 150 10 C 190 130 250 200 330 250 Z" fill={P.ink} />
        <path d="M680 360 C 760 250 740 110 650 10 C 610 130 550 200 470 250 Z" fill={P.ink} />
      </svg>
    </div>
  );
};

const Eye: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const open = easeOutBack(prog(g, t0 - 0.1, t0 + 0.2));
  const blink = 1 - 0.85 * Math.exp(-((g * 1.7) % 1) * 30) * (g > t0 + 0.6 ? 1 : 0);
  const sy = Math.max(0.04, open) * blink;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <svg width={1500} height={760} viewBox="0 0 1500 760" style={{transform: `scaleY(${sy})`, opacity: 0.6}}>
        <path d="M20 380 Q 750 -120 1480 380 Q 750 880 20 380 Z" fill="none" stroke={P.white} strokeWidth={16} />
        <circle cx={750 + Math.sin(g * 3) * 90} cy={380} r={150} fill={P.pink} />
        <circle cx={750 + Math.sin(g * 3) * 90} cy={380} r={70} fill={P.ink} />
        <circle cx={700 + Math.sin(g * 3) * 90} cy={330} r={22} fill={P.white} />
      </svg>
    </AbsoluteFill>
  );
};

const Venn: React.FC<{g: number}> = ({g}) => {
  const p = easeInOut(prog(g, 16.1, 16.8));
  const off = (1 - p) * 820 + 170;
  const st = {position: 'absolute' as const, top: 540 - 380, width: 760, height: 760, borderRadius: 999, border: `16px solid ${P.violet}`, opacity: 0.55};
  return (
    <AbsoluteFill>
      <div style={{...st, left: 960 - 380 - off}} />
      <div style={{...st, left: 960 - 380 + off}} />
    </AbsoluteFill>
  );
};

const Lasers: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 7}).map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 160 + i * 270,
          top: -40,
          width: 8,
          height: 1500,
          transformOrigin: '50% 0',
          transform: `rotate(${Math.sin(g * 2.4 + i * 0.9) * 42}deg)`,
          background: [P.lime, P.pink, P.white][i % 3],
          opacity: 0.55,
          boxShadow: `0 0 24px ${[P.lime, P.pink, P.white][i % 3]}`,
        }}
      />
    ))}
  </AbsoluteFill>
);

const Pupil: React.FC<{g: number}> = ({g}) => {
  const start = wordStart('DILATANO', 8);
  const rim = wordStart('RIMANIAMO', 8);
  const luc = wordStart('LUCIDI', 8);
  let r = 70 + 330 * easeInOut(prog(g, start - 0.15, start + 0.5));
  if (g >= rim) r = 400 - 280 * easeInOut(prog(g, rim, rim + 0.35));
  if (g >= luc) r = 120 * (1 - prog(g, luc, luc + 0.1));
  const show = g < luc + 0.1;
  const breathe = 1 + 0.03 * beatPulse(g);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {show && (
        <div
          style={{
            width: 1000,
            height: 1000,
            borderRadius: 999,
            background: `radial-gradient(circle, ${P.violet} 0 ${r / 10}%, #7B2BFF ${r / 10}% 100%)`,
            transform: `scale(${breathe})`,
            opacity: 0.95,
            boxShadow: `0 0 0 24px ${P.violet}55`,
          }}
        >
          <div style={{position: 'absolute', left: 500 - r, top: 500 - r, width: r * 2, height: r * 2, borderRadius: 999, background: P.ink}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const Waves: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', flexDirection: 'row', gap: 14}}>
    {Array.from({length: 54}).map((_, i) => {
      const h = 50 + 340 * Math.abs(Math.sin(i * 0.55 + g * 7)) * (0.3 + 0.9 * beatPulse(g, 6)) + 60 * random(`wv${i}-${Math.floor(g * 14)}`);
      return <div key={i} style={{width: 20, height: h, borderRadius: 10, background: 'rgba(255,228,77,0.3)', alignSelf: 'flex-end'}} />;
    })}
  </AbsoluteFill>
);

// ───────────── tema per istante ─────────────
const T = {
  a: {bg: P.violet, fg: P.yellow, sh: 'rgba(26,8,64,0.45)'},
  b: {bg: P.red, fg: P.ink, sh: 'rgba(255,255,255,0.22)'},
  c: {bg: P.ink, fg: P.lime, sh: 'rgba(198,255,46,0.2)'},
  d: {bg: P.pink, fg: P.deepViolet, sh: 'rgba(255,255,255,0.4)'},
  night: {bg: P.night, fg: P.cream, sh: 'rgba(0,0,0,0.5)'},
  hell: {bg: P.hell, fg: P.ink, sh: 'rgba(255,255,255,0.25)'},
  blue: {bg: P.blue, fg: P.white, sh: 'rgba(0,0,40,0.4)'},
  sun: {bg: P.yellow, fg: P.violet, sh: 'rgba(26,8,64,0.25)'},
  white: {bg: P.cream, fg: P.ink, sh: 'rgba(0,0,0,0.12)'},
};
const DEMON_AT = wordStart('DIVENTIAMO', 4);

const themeFor = (g: number, line: number): Theme => {
  switch (line) {
    case 0:
      return T.a;
    case 1:
      return T.b;
    case 2:
      return T.c;
    case 3:
      return T.d;
    case 4:
      return g >= DEMON_AT - 0.02 ? T.hell : T.night;
    case 5:
      return T.blue;
    case 6:
      return T.sun;
    case 7: {
      const k = lastBeat(g) % 2;
      return k ? {bg: P.blue, fg: P.white, sh: 'rgba(198,255,46,0.5)'} : {bg: P.ink, fg: P.lime, sh: 'rgba(255,255,255,0.18)'};
    }
    case 8:
      return g >= wordStart('LUCIDI', 8) - 0.01 ? T.white : {bg: P.ink, fg: P.yellow, sh: 'rgba(0,0,0,0.6)'};
    default:
      return T.a;
  }
};

const Layer: React.FC<{g: number; line: number}> = ({g, line}) => {
  switch (line) {
    case 0:
      return <Stripes g={g} />;
    case 1:
      return <SpeedLines g={g} />;
    case 2:
      return <Rays g={g} />;
    case 3:
      return <Dots g={g} />;
    case 4:
      return g >= DEMON_AT - 0.02 ? <Horns g={g} t0={wordStart('DEMONI', 4) - 0.05} /> : <Moon g={g} t0={lineStart(4)} />;
    case 5:
      return <Eye g={g} t0={wordStart('SGUARDO', 5)} />;
    case 6:
      return <Venn g={g} />;
    case 7:
      return <Lasers g={g} />;
    case 8:
      return <Pupil g={g} />;
    default:
      return <Waves g={g} />;
  }
};

// ───────────── parola a sillabe ─────────────
const WordView: React.FC<{g: number; idx: number; theme: Theme}> = ({g, idx, theme}) => {
  const w = WORDS[idx];
  const shown = w.syl.filter((s) => s.s <= g + 0.02);
  if (!shown.length) return null;
  const n = w.syl.reduce((a, s) => a + s.t.length, 0);
  const size = Math.max(210, Math.min(700, 1620 / (n * 0.64)));
  const ox = (random(`ox${idx}`) - 0.5) * 120;
  const oy = (random(`oy${idx}`) - 0.5) * 70;
  const gr = (random(`gr${idx}`) - 0.5) * 6;
  const t0 = w.syl[0].s;
  const since = g - t0;
  const pulse = 1 + 0.04 * beatPulse(g);
  let extra = '';
  let jx = 0;
  let jy = 0;
  if (w.w === 'LITIGARE' || w.w === 'ENEMIES') {
    jx = Math.sin(g * 90) * 14;
    jy = Math.cos(g * 77) * 10;
  }
  if (w.w === 'FRETTA') extra = 'scaleX(1.25) skewX(-14deg)';
  if (w.w === 'FOLLI') extra = `rotate(${Math.sin(g * 20) * 10}deg)`;
  if (w.w === 'DEMONI') extra = `scale(${1 + 0.05 * Math.sin(g * 40)})`;
  const glitch = w.w === 'MEMORY' || w.w === 'RY';
  const fr = Math.floor(g * 30);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate(${ox + jx}px, ${oy + jy}px) rotate(${gr}deg) scale(${pulse}) ${extra}`,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: size * 0.015, filter: `url(#wob${Math.floor(g * 20) % 3})`}}>
        {shown.map((s, i) => {
          const t = g - s.s;
          const p = clamp(t / 0.07);
          const sc = 0.55 + 0.45 * easeOutBack(p);
          const rot = (random(`r${idx}-${i}`) - 0.5) * 9 * (1 - 0.4 * p);
          const dy = (1 - p) * 70 + (random(`d${idx}-${i}`) - 0.5) * 36;
          const gl = glitch ? {textShadow: `${(random(`g1${fr}`) - 0.5) * 30}px 0 ${P.red}, ${(random(`g2${fr}`) - 0.5) * 30}px 0 ${P.blue}`} : {};
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: FONT,
                fontSize: size,
                lineHeight: 1,
                color: theme.fg,
                transform: `translateY(${dy}px) rotate(${rot}deg) scale(${sc})`,
                textShadow: `${size * 0.035}px ${size * 0.055}px 0 ${theme.sh}`,
                letterSpacing: -size * 0.01,
                ...gl,
              }}
            >
              {s.t}
            </span>
          );
        })}
      </div>
      {since < 0 ? null : null}
    </div>
  );
};

const Mark: React.FC<{g: number; theme: Theme}> = ({g, theme}) => (
  <>
    <div style={{position: 'absolute', left: 48, top: 36, fontFamily: FONT, fontSize: 38, color: theme.fg, opacity: 0.85, letterSpacing: 2}}>22SIMBA</div>
    <div style={{position: 'absolute', left: 0, bottom: 0, height: 10, width: `${(g / DURATION) * 100}%`, background: theme.fg, opacity: 0.8}} />
  </>
);

export const Simba: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const g = frame / FPS;
  let idx = 0;
  for (let i = 0; i < WORDS.length; i++) if (WORDS[i].start <= g + 0.02) idx = i;
  const line = WORDS[idx].line;
  const theme = themeFor(g, line);
  const sign = g >= SIGN_AT;
  const sinceLine = g - lineStart(line);
  const flashT = g - (line === 4 && g >= DEMON_AT - 0.02 ? DEMON_AT : lineStart(line));
  const signT = g - SIGN_AT;
  const bg = sign ? P.violet : theme.bg;
  const fg = sign ? P.yellow : theme.fg;
  void sinceLine;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        {[0, 1, 2].map((i) => (
          <filter key={i} id={`wob${i}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={i * 7 + 3} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={14} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </svg>
      {!sign && <Layer g={g} line={line} />}
      {sign && <Waves g={g} />}
      <div
        style={{
          position: 'absolute',
          right: -60,
          bottom: -170,
          fontFamily: FONT,
          fontSize: 760,
          lineHeight: 1,
          color: 'transparent',
          WebkitTextStroke: `6px ${fg}`,
          opacity: 0.1,
          transform: `rotate(${-8 + Math.sin(g) * 2}deg)`,
        }}
      >
        22
      </div>
      {!sign && <WordView g={g} idx={idx} theme={theme} />}
      {sign && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', filter: `url(#wob${Math.floor(g * 20) % 3})`}}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 330,
              color: P.yellow,
              transform: `scale(${0.4 + 0.6 * easeOutBack(clamp(signT / 0.22))}) rotate(${-3 * (1 - clamp(signT / 0.3))}deg)`,
              textShadow: `12px 18px 0 rgba(26,8,64,0.45)`,
            }}
          >
            22SIMBA
          </div>
        </AbsoluteFill>
      )}
      <Mark g={g} theme={{bg, fg, sh: ''}} />
      {/* scatto di colore a ogni cambio scena */}
      <AbsoluteFill style={{background: fg, opacity: sign ? 0 : 0.3 * Math.exp(-Math.max(0, flashT) * 42) * (flashT < 0.2 ? 1 : 0), pointerEvents: 'none'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('simba/grain.png')})`, backgroundSize: '512px', opacity: 0.1, mixBlendMode: 'overlay', transform: `translate(${(frame * 37) % 200}px, ${(frame * 53) % 200}px)`}} />
      <Audio src={staticFile('simba/audio.m4a')} />
    </AbsoluteFill>
  );
};
