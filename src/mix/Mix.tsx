import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, random, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

/**
 * Mix dei reel andati bene: parole intere giganti stile "Simba" (font Lilita, bordo ondulato),
 * campi di colore pieni a tempo e una figura per ogni frase come in "Ti Dirò"/"Notte".
 */
export const FPS = 60;
export const W = 1920;
export const H = 1080;
const SIGN_AT = 20.98;
export const DURATION = 22.0;
export const MIX_FRAMES = Math.round(DURATION * FPS);
type Word = {w: string; line: number; start: number; end: number};
const WORDS = data.words as Word[];
const BEATS = data.beats as number[];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const prog = (g: number, a: number, b: number) => clamp((g - a) / (b - a));
const easeOutBack = (t: number) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2;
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
const lineEnd = (l: number) => WORDS.filter((w) => w.line === l).slice(-1)[0].end;
const wordStart = (txt: string, line: number) => WORDS.find((w) => w.line === line && w.w === txt)!.start;

const FONT = '"MixLilita", "Impact", sans-serif';
const useFonts = () => {
  const [handle] = useState(() => delayRender('font Mix'));
  useEffect(() => {
    new FontFace('MixLilita', `url(${staticFile('mix/Lilita.woff2')})`)
      .load()
      .then((f) => document.fonts.add(f))
      .finally(() => continueRender(handle));
  }, [handle]);
};

const P = {
  violet: '#5B00F5', yellow: '#FFE44D', red: '#FF2438', ink: '#0B0B10', lime: '#C6FF2E', pink: '#FF7AD9', deepViolet: '#1A0840',
  blue: '#1636FF', night: '#070A2A', cream: '#F5F0E0', white: '#FFFFFF', orange: '#FF8A1F', teal: '#00C2A8',
};
type Theme = {bg: string; fg: string; sh: string};
const th = (bg: string, fg: string, sh = 'rgba(0,0,0,0.3)'): Theme => ({bg, fg, sh});

// tema + figura per frase
const THEMES: Theme[] = [
  th(P.ink, P.lime, 'rgba(198,255,46,0.2)'), // 0 tossico flow
  th(P.violet, P.yellow, 'rgba(26,8,64,0.45)'), // 1 più ne faccio
  th(P.yellow, P.violet, 'rgba(26,8,64,0.25)'), // 2 soldi
  th(P.night, P.cream, 'rgba(0,0,0,0.5)'), // 3 siga
  th(P.red, P.ink, 'rgba(255,255,255,0.22)'), // 4 filtri
  th(P.pink, P.deepViolet, 'rgba(255,255,255,0.4)'), // 5 mangiare
  th(P.blue, P.white, 'rgba(0,0,40,0.4)'), // 6 occhi
  th(P.ink, P.lime, 'rgba(198,255,46,0.2)'), // 7 chiamo
  th(P.cream, P.ink, 'rgba(0,0,0,0.12)'), // 8 la noia
  th(P.violet, P.yellow, 'rgba(26,8,64,0.45)'), // 9 amica
  th(P.yellow, P.ink, 'rgba(0,0,0,0.2)'), // 10 pare
  th(P.red, P.ink, 'rgba(255,255,255,0.22)'), // 11 si chiama
  th(P.ink, P.yellow, 'rgba(0,0,0,0.6)'), // 12 para
  th(P.pink, P.ink, 'rgba(255,255,255,0.4)'), // 13 tr*ia
  th(P.night, P.cream, 'rgba(0,0,0,0.5)'), // 14 trasportare
  th(P.blue, P.white, 'rgba(0,0,40,0.4)'), // 15 stanno con me
  th(P.yellow, P.violet, 'rgba(26,8,64,0.25)'), // 16 weekend
  th(P.red, P.white, 'rgba(0,0,0,0.25)'), // 17 chi mi ama
  th(P.lime, P.ink, 'rgba(0,0,0,0.15)'), // 18 scollo
  th(P.cream, P.ink, 'rgba(0,0,0,0.12)'), // 19 mi porta
  th(P.violet, P.yellow, 'rgba(26,8,64,0.45)'), // 20 varesotto
  th(P.ink, P.pink, 'rgba(255,122,217,0.2)'), // 21 bicchiere
  th(P.red, P.yellow, 'rgba(0,0,0,0.3)'), // 22 shitto
  th(P.blue, P.white, 'rgba(0,0,40,0.4)'), // 23 amico
  th(P.yellow, P.ink, 'rgba(0,0,0,0.2)'), // 24 foto
];

const full = {position: 'absolute' as const, left: 0, top: 0, width: W, height: H};
const Stripes: React.FC<{g: number; c?: string}> = ({g, c = 'rgba(255,255,255,0.08)'}) => (
  <AbsoluteFill style={{background: `repeating-linear-gradient(-35deg, ${c} 0 100px, transparent 100px 200px)`, backgroundPosition: `${g * 220}px 0`}} />
);
const SpeedLines: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 16}).map((_, i) => {
      const sp = 1.2 + random(`sp${i}`) * 2.2;
      const x = 2400 - (((g * sp + random(`sx${i}`)) % 1) * 3200);
      return <div key={i} style={{position: 'absolute', top: 40 + random(`sy${i}`) * 1000, left: x, width: 400 + random(`sw${i}`) * 700, height: 10 + random(`sh${i}`) * 14, background: 'rgba(11,11,16,0.28)', borderRadius: 8}} />;
    })}
  </AbsoluteFill>
);
const Rays: React.FC<{g: number; c?: string}> = ({g, c = 'rgba(255,255,255,0.16)'}) => (
  <AbsoluteFill style={{background: `repeating-conic-gradient(from ${g * 25}deg at 50% 50%, ${c} 0deg 9deg, transparent 9deg 30deg)`}} />
);
const Dots: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.2) 9px, transparent 10px)', backgroundSize: '70px 70px', backgroundPosition: `${g * 90}px ${g * 60}px`}} />
);
const Waves: React.FC<{g: number; c?: string}> = ({g, c = 'rgba(255,228,77,0.3)'}) => (
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', flexDirection: 'row', gap: 14}}>
    {Array.from({length: 54}).map((_, i) => {
      const h = 50 + 340 * Math.abs(Math.sin(i * 0.55 + g * 7)) * (0.3 + 0.9 * beatPulse(g, 6)) + 60 * random(`wv${i}-${Math.floor(g * 14)}`);
      return <div key={i} style={{width: 20, height: h, borderRadius: 10, background: c, alignSelf: 'flex-end'}} />;
    })}
  </AbsoluteFill>
);
const Eye: React.FC<{g: number; t0: number; iris?: string; look?: number}> = ({g, t0, iris = P.pink, look = 90}) => {
  const open = easeOutBack(prog(g, t0 - 0.1, t0 + 0.2));
  const sy = Math.max(0.04, open);
  const dx = Math.sin(g * 3) * look;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <svg width={1500} height={760} viewBox="0 0 1500 760" style={{transform: `scaleY(${sy})`, opacity: 0.6}}>
        <path d="M20 380 Q 750 -120 1480 380 Q 750 880 20 380 Z" fill="none" stroke={P.white} strokeWidth={16} />
        <circle cx={750 + dx} cy={380} r={150} fill={iris} />
        <circle cx={750 + dx} cy={380} r={70} fill={P.ink} />
        <circle cx={700 + dx} cy={330} r={22} fill={P.white} />
      </svg>
    </AbsoluteFill>
  );
};

// ── figure nuove, legate al significato della frase ──
const Bubbles: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 28}).map((_, i) => {
      const sp = 0.25 + random(`bs${i}`) * 0.5;
      const y = 1200 - (((g * sp + random(`by${i}`)) % 1) * 1400);
      const r = 20 + random(`br${i}`) * 70;
      return <div key={i} style={{position: 'absolute', left: random(`bx${i}`) * 1900 + Math.sin(g * 3 + i) * 30, top: y, width: r, height: r, borderRadius: 99, border: `6px solid rgba(198,255,46,0.55)`, background: i % 4 === 0 ? 'rgba(198,255,46,0.2)' : 'transparent'}} />;
    })}
    <svg width={W} height={H} style={full}>
      <path d={`M0 900 ${Array.from({length: 20}).map((_, i) => `Q ${i * 100 + 50} ${900 + Math.sin(g * 5 + i) * 60 * (i % 2 ? 1 : -1)} ${i * 100 + 100} 900`).join(' ')}`} stroke={P.lime} strokeWidth={14} fill="none" opacity={0.6} />
    </svg>
  </AbsoluteFill>
);
const Staircase: React.FC<{g: number; t0: number}> = ({g, t0}) => (
  <AbsoluteFill style={{justifyContent: 'flex-end', flexDirection: 'row', alignItems: 'flex-end'}}>
    {Array.from({length: 12}).map((_, i) => {
      const p = easeOutBack(prog(g, t0 + i * 0.045, t0 + i * 0.045 + 0.18));
      return <div key={i} style={{width: 160, height: (90 + i * 75) * p, background: i === 11 ? P.yellow : 'rgba(255,228,77,0.35)'}} />;
    })}
  </AbsoluteFill>
);
const MoneyRain: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 22}).map((_, i) => {
      const sp = 0.5 + random(`ms${i}`) * 0.7;
      const y = -200 + (((g * sp + random(`my${i}`)) % 1) * 1500);
      return (
        <div key={i} style={{position: 'absolute', left: random(`mx${i}`) * 1800, top: y, fontFamily: FONT, fontSize: 90 + random(`mz${i}`) * 90, color: P.violet, opacity: 0.35, transform: `rotate(${Math.sin(g * 3 + i) * 40}deg)`}}>
          {i % 3 === 0 ? '$' : '€'}
        </div>
      );
    })}
  </AbsoluteFill>
);
const Cig: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const p = easeOutBack(prog(g, t0, t0 + 0.25));
  const glow = 0.5 + 0.5 * beatPulse(g, 5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 120 - (1 - p) * 700, top: 780, width: 720, height: 46, background: P.cream, borderRadius: 8, boxShadow: '0 0 0 0'}}>
        <div style={{position: 'absolute', right: 0, top: 0, width: 150, height: 46, background: P.orange, borderRadius: '0 8px 8px 0'}} />
        <div style={{position: 'absolute', right: -24, top: 3, width: 40, height: 40, borderRadius: 99, background: P.red, boxShadow: `0 0 ${60 * glow}px ${P.orange}`}} />
      </div>
      <svg width={W} height={H} style={full}>
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${820 + k * 40} 790 C ${760 + Math.sin(g * 2 + k) * 90} 640, ${900 + Math.cos(g * 2 + k) * 110} 520, ${820 + Math.sin(g * 1.4 + k) * 120} 300 S ${900 + k * 60} 40, ${860} -40`} stroke="rgba(245,240,224,0.35)" strokeWidth={28 - k * 6} fill="none" strokeLinecap="round" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
const Filters: React.FC<{g: number; line: number}> = ({g, line}) => {
  const s = lineStart(line);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 90, paddingTop: 640}}>
      {[0, 1, 2, 3].map((i) => {
        const burn = prog(g, s + i * 0.15, s + 1.1 + i * 0.15);
        const h = 220 * (1 - burn * 0.8);
        return (
          <div key={i} style={{width: 56, height: 280, position: 'relative'}}>
            <div style={{position: 'absolute', bottom: 0, width: 56, height: 90, background: P.orange, borderRadius: 6}} />
            <div style={{position: 'absolute', bottom: 90, width: 56, height: h, background: P.cream, borderRadius: 6, opacity: 0.9}} />
            <div style={{position: 'absolute', bottom: 90 + h - 12, left: 6, width: 44, height: 24, borderRadius: 99, background: P.ink, boxShadow: `0 0 ${24 + 20 * beatPulse(g)}px ${P.yellow}`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const Pac: React.FC<{g: number; line: number}> = ({g, line}) => {
  const s = lineStart(line);
  const x = -300 + prog(g, s, s + 1.25) * 2500;
  const mouth = 8 + 36 * Math.abs(Math.sin(g * 16));
  return (
    <AbsoluteFill>
      {Array.from({length: 14}).map((_, i) => (x - 120 < i * 140 ? <div key={i} style={{position: 'absolute', left: i * 140 + 40, top: 770, width: 36, height: 36, borderRadius: 99, background: P.deepViolet, opacity: 0.55}} /> : null))}
      <svg width={300} height={300} viewBox="-150 -150 300 300" style={{position: 'absolute', left: x - 150, top: 640}}>
        <path d={`M0 0 L ${140 * Math.cos((mouth * Math.PI) / 180)} ${-140 * Math.sin((mouth * Math.PI) / 180)} A140 140 0 1 0 ${140 * Math.cos((mouth * Math.PI) / 180)} ${140 * Math.sin((mouth * Math.PI) / 180)} Z`} fill={P.yellow} stroke={P.deepViolet} strokeWidth={10} />
        <circle cx={10} cy={-72} r={14} fill={P.deepViolet} />
      </svg>
    </AbsoluteFill>
  );
};
const Ring: React.FC<{g: number; c: string; t0: number}> = ({g, c, t0}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    {[0, 1, 2, 3].map((i) => {
      const ph = ((g - t0) * 1.6 + i * 0.25) % 1;
      return <div key={i} style={{position: 'absolute', width: 300 + ph * 1500, height: 300 + ph * 1500, borderRadius: 999, border: `${14 * (1 - ph) + 2}px solid ${c}`, opacity: 0.6 * (1 - ph)}} />;
    })}
  </AbsoluteFill>
);
const Flat: React.FC<{g: number}> = ({g}) => (
  <svg width={W} height={H} style={full}>
    <path d={`M0 540 H ${(g * 600) % 2200}`} stroke="rgba(11,11,16,0.55)" strokeWidth={10} fill="none" strokeLinecap="round" />
    <circle cx={(g * 600) % 2200} cy={540} r={20} fill={P.red} />
  </svg>
);
const Together: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const p = easeInOut(prog(g, t0, t0 + 0.5));
  const st = {position: 'absolute' as const, top: 540 - 240, width: 480, height: 480, borderRadius: 999};
  return (
    <AbsoluteFill>
      <div style={{...st, left: 960 - 240 - 700 * (1 - p) - 280 * p, border: `16px solid ${P.yellow}`, opacity: 0.55}} />
      <div style={{...st, left: 960 - 240 + 900 * (1 - p) + 280 * p, background: P.yellow, opacity: 0.35}} />
    </AbsoluteFill>
  );
};
const Car: React.FC<{g: number; t0: number; t1: number}> = ({g, t0, t1}) => {
  const x = -700 + prog(g, t0 - 0.1, t1) * 3000;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 880, width: W, height: 14, background: 'repeating-linear-gradient(90deg, rgba(245,240,224,0.5) 0 90px, transparent 90px 190px)', backgroundPosition: `${-g * 900}px 0`}} />
      <svg width={640} height={260} viewBox="0 0 640 260" style={{position: 'absolute', left: x, top: 650, transform: `translateY(${Math.sin(g * 25) * 3}px)`}}>
        <path d="M20 190 L40 120 Q60 60 150 56 L400 56 Q480 60 540 120 L620 150 L620 200 Z" fill={P.cream} />
        <path d="M110 72 L230 72 L230 125 L70 125 Z M255 72 L390 72 Q440 80 470 125 L255 125 Z" fill={P.night} />
        <circle cx={150} cy={205} r={48} fill={P.ink} stroke={P.cream} strokeWidth={8} />
        <circle cx={500} cy={205} r={48} fill={P.ink} stroke={P.cream} strokeWidth={8} />
      </svg>
    </AbsoluteFill>
  );
};
const Crowd: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 6}).map((_, i) => {
      const a = g * 0.8 + (i * Math.PI * 2) / 6;
      return <div key={i} style={{position: 'absolute', left: 960 + Math.cos(a) * 640 - 60, top: 540 + Math.sin(a) * 340 - 60, width: 120, height: 120, borderRadius: 99, background: P.white, opacity: 0.35}} />;
    })}
  </AbsoluteFill>
);
const Weekend: React.FC<{g: number; t0: number}> = ({g, t0}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', flexDirection: 'row', gap: 26, paddingBottom: 110, paddingLeft: 90, paddingRight: 90}}>
    {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => {
      const on = i >= 5 && g > t0 + 0.3;
      return (
        <div key={i} style={{flex: 1, height: 190 + (on ? 70 * beatPulse(g, 6) : 0), borderRadius: 26, background: on ? P.violet : 'rgba(91,0,245,0.18)', color: on ? P.yellow : P.violet, fontFamily: FONT, fontSize: 100, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {d}
        </div>
      );
    })}
  </AbsoluteFill>
);
const Heart: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <svg width={1100} height={1000} viewBox="0 0 100 90" style={{transform: `scale(${1 + 0.18 * beatPulse(g, 7)})`, opacity: 0.5}}>
      <path d="M50 84 C 8 52 -4 22 20 8 C 36 0 48 12 50 22 C 52 12 64 0 80 8 C 104 22 92 52 50 84 Z" fill={P.white} />
    </svg>
  </AbsoluteFill>
);
const Glass: React.FC<{g: number; t0: number; t1: number; drain?: boolean; c?: string}> = ({g, t0, t1, drain, c = P.yellow}) => {
  const p = prog(g, t0, t1);
  const lvl = drain ? 1 - easeInOut(p) : easeInOut(p);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', width: 520, height: 760, border: `18px solid ${c}`, borderTop: 'none', borderRadius: '0 0 60px 60px', overflow: 'hidden', opacity: 0.6, transform: `rotate(${drain ? -26 * Math.sin(p * Math.PI) : 0}deg)`}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${lvl * 85}%`, background: c, opacity: 0.55}} />
        {Array.from({length: 9}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 40 + random(`gb${i}`) * 400, bottom: `${((g * (0.3 + random(`gs${i}`) * 0.4) + random(`gy${i}`)) % 1) * lvl * 85}%`, width: 26, height: 26, borderRadius: 99, border: `5px solid ${c}`}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const Pin: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const p = prog(g, t0, t0 + 0.9);
  const x = 200 + p * 1500;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={full}>
        <path d={`M200 860 Q 700 560 1000 820 T ${200 + 1500} 700`} stroke="rgba(11,11,16,0.35)" strokeWidth={12} fill="none" strokeDasharray="6 30" strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: x - 50, top: 700 - Math.sin(p * Math.PI) * 120, width: 100, height: 100, borderRadius: '50% 50% 50% 0', background: P.red, transform: 'rotate(-45deg)'}} />
    </AbsoluteFill>
  );
};
const Smoke: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill>
    {Array.from({length: 14}).map((_, i) => {
      const ph = (g * 0.5 + random(`sm${i}`)) % 1;
      const r = 120 + ph * 520;
      return <div key={i} style={{position: 'absolute', left: random(`sx${i}`) * 1800 - r / 2, top: 900 - ph * 1000 - r / 2, width: r, height: r, borderRadius: 999, background: P.ink, opacity: 0.22 * (1 - ph)}} />;
    })}
  </AbsoluteFill>
);
const Strobe: React.FC<{g: number}> = ({g}) => <AbsoluteFill style={{background: lastBeat(g) % 2 ? 'rgba(255,255,255,0.18)' : 'transparent'}} />;
const Photo: React.FC<{g: number; t0: number}> = ({g, t0}) => {
  const t = g - t0;
  const fl = t >= 0 ? Math.exp(-t * 14) : 0;
  const c = {position: 'absolute' as const, width: 130, height: 130, borderColor: P.ink, borderStyle: 'solid' as const};
  return (
    <AbsoluteFill>
      <div style={{...c, left: 150, top: 110, borderWidth: '16px 0 0 16px'}} />
      <div style={{...c, right: 150, top: 110, borderWidth: '16px 16px 0 0'}} />
      <div style={{...c, left: 150, bottom: 110, borderWidth: '0 0 16px 16px'}} />
      <div style={{...c, right: 150, bottom: 110, borderWidth: '0 16px 16px 0'}} />
      <AbsoluteFill style={{background: P.white, opacity: fl}} />
    </AbsoluteFill>
  );
};

const Layer: React.FC<{g: number; line: number}> = ({g, line}) => {
  const s = lineStart(line);
  switch (line) {
    case 0: return <Bubbles g={g} />;
    case 1: return <Staircase g={g} t0={s} />;
    case 2: return <MoneyRain g={g} />;
    case 3: return <Cig g={g} t0={s} />;
    case 4: return <Filters g={g} line={line} />;
    case 5: return <Pac g={g} line={line} />;
    case 6: return <Eye g={g} t0={s} />;
    case 7: return <Ring g={g} c={P.lime} t0={s} />;
    case 8: return <Flat g={g} />;
    case 9: return <Together g={g} t0={s} />;
    case 10: return <Stripes g={g} c="rgba(11,11,16,0.12)" />;
    case 11: return <SpeedLines g={g} />;
    case 12: return <Dots g={g} />;
    case 13: return <Rays g={g} />;
    case 14: return <Car g={g} t0={s} t1={lineEnd(14)} />;
    case 15: return <Crowd g={g} />;
    case 16: return <Weekend g={g} t0={s} />;
    case 17: return (<><Heart g={g} /><Ring g={g} c={P.white} t0={s} /></>);
    case 18: return <Glass g={g} t0={s} t1={s + 1.0} drain c={P.ink} />;
    case 19: return <Pin g={g} t0={s} />;
    case 20: return <Glass g={g} t0={s} t1={s + 0.9} />;
    case 21: return <Eye g={g} t0={s} iris={P.pink} look={20} />;
    case 22: return (<><Smoke g={g} /><Strobe g={g} /></>);
    case 23: return <Eye g={g} t0={s} iris={P.yellow} look={150} />;
    default: return <Photo g={g} t0={wordStart('FOTO', 24)} />;
  }
};

const WordView: React.FC<{g: number; idx: number; theme: Theme}> = ({g, idx, theme}) => {
  const w = WORDS[idx];
  const t = g - w.start;
  if (t < -0.02) return null;
  const n = w.w.length;
  const size = Math.max(210, Math.min(700, 1620 / (n * 0.64)));
  const ox = (random(`ox${idx}`) - 0.5) * 120;
  const oy = (random(`oy${idx}`) - 0.5) * 70;
  const gr = (random(`gr${idx}`) - 0.5) * 6;
  const p = clamp((t + 0.02) / 0.07);
  const sc = 0.55 + 0.45 * easeOutBack(p);
  const dy = (1 - p) * 70;
  const pulse = 1 + 0.04 * beatPulse(g);
  let extra = '';
  if (w.w === 'PARE' || w.w === 'PARA') extra = `skewX(${Math.sin(g * 30) * 8}deg)`;
  if (w.w === 'TRASPORTARE') extra = 'scaleX(1.12) skewX(-12deg)';
  if (w.w === 'SOLDI') extra = `rotate(${Math.sin(g * 18) * 6}deg)`;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translate(${ox}px, ${oy}px) rotate(${gr}deg) scale(${pulse}) ${extra}`}}>
      <div style={{filter: `url(#wob${Math.floor(g * 20) % 3})`}}>
        <span style={{display: 'inline-block', fontFamily: FONT, fontSize: size, lineHeight: 1, color: theme.fg, transform: `translateY(${dy}px) scale(${sc})`, textShadow: `${size * 0.035}px ${size * 0.055}px 0 ${theme.sh}`, letterSpacing: -size * 0.01}}>
          {w.w}
        </span>
      </div>
    </div>
  );
};

export const Mix: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const g = frame / FPS;
  let idx = 0;
  for (let i = 0; i < WORDS.length; i++) if (WORDS[i].start <= g + 0.02) idx = i;
  const line = WORDS[idx].line;
  const sign = g >= SIGN_AT;
  const theme = THEMES[line];
  const bg = sign ? P.violet : theme.bg;
  const fg = sign ? P.yellow : theme.fg;
  const flashT = g - lineStart(line);
  const signT = g - SIGN_AT;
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
      {!sign ? <Layer g={g} line={line} /> : <Waves g={g} />}
      <div style={{position: 'absolute', right: -60, bottom: -170, fontFamily: FONT, fontSize: 760, lineHeight: 1, color: 'transparent', WebkitTextStroke: `6px ${fg}`, opacity: 0.1, transform: `rotate(${-8 + Math.sin(g) * 2}deg)`}}>22</div>
      {!sign && <WordView g={g} idx={idx} theme={theme} />}
      {sign && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', filter: `url(#wob${Math.floor(g * 20) % 3})`}}>
          <div style={{fontFamily: FONT, fontSize: 330, color: P.yellow, transform: `scale(${0.4 + 0.6 * easeOutBack(clamp(signT / 0.22))}) rotate(${-3 * (1 - clamp(signT / 0.3))}deg)`, textShadow: '12px 18px 0 rgba(26,8,64,0.45)'}}>22SIMBA</div>
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', left: 48, top: 36, fontFamily: FONT, fontSize: 38, color: fg, opacity: 0.85, letterSpacing: 2}}>22SIMBA</div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 10, width: `${Math.min(1, g / SIGN_AT) * 100}%`, background: fg, opacity: 0.8}} />
      <AbsoluteFill style={{background: fg, opacity: sign ? 0 : 0.3 * Math.exp(-Math.max(0, flashT) * 42) * (flashT < 0.2 ? 1 : 0), pointerEvents: 'none'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('mix/grain.png')})`, backgroundSize: '512px', opacity: 0.1, mixBlendMode: 'overlay', transform: `translate(${(frame * 37) % 200}px, ${(frame * 53) % 200}px)`}} />
      <Audio src={staticFile('mix/audio.m4a')} />
    </AbsoluteFill>
  );
};
