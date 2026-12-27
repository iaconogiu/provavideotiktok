import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import J from './voice.json';

// Reel MOTB: tre duelli a rischio cartellino. Tutto agganciato ai tempi delle parole (voice.json)
export const MOTB_FPS = 30;
export const MOTB_FRAMES = Math.floor((J.dur + J.tail) * MOTB_FPS);
const T = (s: number, i: number) => J.words.filter((w) => w.seg === s)[i].start - 0.04;
const f = (p: string) => staticFile('motb/' + p);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Y = '#ffd400';

if (typeof document !== 'undefined') {
  const h = delayRender('font');
  Promise.all([['900', 'bc900'], ['700', 'bc700']].map(([w, n]) => new FontFace('BC', `url(${f(n + '.woff2')})`, {weight: w}).load()))
    .then((a) => { a.forEach((x) => document.fonts.add(x)); continueRender(h); });
}

type Th = {top: string; mid: string; bot: string; dark: string; dark2: string; line: string; head: string; st: string};
const BLU: Th = {top: '#2323a8', mid: '#0e0f63', bot: '#04062a', dark: '#0b0b56', dark2: '#17179a', line: '#2fe0d0', head: '#1b39c9', st: 'st_blu.jpg'};
const PRE: Th = {top: '#8d0b38', mid: '#4a0236', bot: '#170019', dark: '#33033f', dark2: '#4d0a5c', line: '#19e88b', head: '#d6095b', st: 'st_rosso.jpg'};
const HOT: Th = {top: '#a3231a', mid: '#3a0d4e', bot: '#08062c', dark: '#0b0b56', dark2: '#17179a', line: '#2fe0d0', head: '#d63a12', st: 'st_blu.jpg'};

const useT = () => useCurrentFrame() / useVideoConfig().fps;
const pop = (t: number, a: number, damping = 13) => spring({frame: (t - a) * 30, fps: 30, config: {damping, stiffness: 190, mass: 0.7}});

// ---------- sfondi
const Bg: React.FC<{th: Th; photo?: number; from: number; who?: string}> = ({th, photo = 0, from, who}) => {
  const t = useT(); const k = t - from;
  return (
    <AbsoluteFill style={{background: th.bot, overflow: 'hidden'}}>
      {photo > 0 && <Img src={f(th.st)} style={{position: 'absolute', width: 1240, height: 2100, left: -80 + Math.sin(t * 0.7) * 26, top: -90, transform: `scale(${1.04 + k * 0.022})`, opacity: photo}} />}
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${th.top} 0%, ${th.mid} 34%, ${th.bot} 74%)`, opacity: photo > 0 ? 0.28 : 1}} />
      {photo === 0 && [0, 1, 2, 3].map((i) => {
        const x = 540 + Math.sin(t * (0.5 + i * 0.17) + i * 2) * 420, y = 330 + i * 330 + Math.cos(t * 0.6 + i) * 140;
        return <div key={i} style={{position: 'absolute', left: x - 480, top: y - 480, width: 960, height: 960, background: `radial-gradient(circle, ${i % 2 ? th.head : th.top}55 0%, transparent 65%)`}} />;
      })}
      {who && <AbsoluteFill style={{opacity: 0.3, filter: 'blur(9px)', mixBlendMode: 'soft-light'}}><Player k={who} x={560 - k * 40} y={250} s={1.35} /></AbsoluteFill>}
      <AbsoluteFill style={{background: `linear-gradient(180deg, transparent 58%, ${th.bot}ee 100%)`}} />
    </AbsoluteFill>
  );
};

// ---------- targhette testo
const Plate: React.FC<{w: string[]; at: number[]; y: number; dark?: boolean; th: Th; max?: number}> = ({w, at, y, dark, th, max = 88}) => {
  const t = useT(); if (t < at[0] - 0.08) return null;
  const n = w.join(' ').length; const fs = Math.min(max, 930 / (n * 0.475 + 0.8));
  const e = interpolate(t, [at[0] - 0.08, at[0] + 0.09], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top: y, width: 1080, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', padding: `${fs * 0.05}px ${fs * 0.42}px ${fs * 0.1}px`, display: 'flex', gap: fs * 0.24}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: 'left', transform: `skewX(-14deg) scaleX(${e})`, background: dark ? `linear-gradient(180deg, ${th.dark2}, ${th.dark})` : 'linear-gradient(180deg,#fff,#ece8f5)', borderBottom: `6px solid ${th.line}`, boxShadow: '0 10px 26px rgba(0,0,0,.35)'}} />
        {w.map((x, i) => {
          const p = interpolate(t, [at[i] - 0.03, at[i] + 0.07], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
          return <span key={i} style={{position: 'relative', fontFamily: 'BC', fontWeight: 900, fontSize: fs, lineHeight: 1.08, letterSpacing: 0.5, whiteSpace: 'nowrap', color: dark ? Y : th.dark, opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>{x}</span>;
        })}
      </div>
    </div>
  );
};
type Row = [string, number, number][]; // testo, frase, parola
const Cap: React.FC<{a?: Row; b?: Row; y?: number; th: Th; at?: number}> = ({a, b, y = 660, th, at}) => {
  const g = (r: Row) => r.map(([, s, i]) => at ?? T(s, i));
  const n = (r: Row) => Math.min(88, 930 / (r.map((x) => x[0]).join(' ').length * 0.475 + 0.8));
  return <>{a && <Plate w={a.map((x) => x[0])} at={g(a)} y={y} th={th} />}{b && <Plate w={b.map((x) => x[0])} at={g(b)} y={y + (a ? n(a) * 1.23 + 12 : 0)} dark th={th} />}</>;
};

// ---------- pillole partita
const Crest: React.FC<{c: [string, string]; s?: number}> = ({c, s = 34}) => (
  <svg width={s} height={s * 1.12} viewBox="0 0 34 38"><defs><clipPath id={`k${c.join('').replace(/#/g, '')}`}><path d="M2 2H32V20C32 29 24 34 17 37C10 34 2 29 2 20Z" /></clipPath></defs>
    <g clipPath={`url(#k${c.join('').replace(/#/g, '')})`}><rect width="17" height="38" fill={c[0]} /><rect x="17" width="17" height="38" fill={c[1]} /></g>
    <path d="M2 2H32V20C32 29 24 34 17 37C10 34 2 29 2 20Z" fill="none" stroke="#111" strokeWidth="2.4" /></svg>
);
const Pills: React.FC<{lega: string; m: string; c1: [string, string]; c2: [string, string]; th: Th; from: number}> = ({lega, m, c1, c2, th, from}) => {
  const t = useT(); const e = interpolate(t, [from, from + 0.25], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const s = {fontFamily: 'BC', fontWeight: 900, fontSize: 42, lineHeight: '58px', height: 58, position: 'relative', display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', whiteSpace: 'nowrap'} as const;
  return (
    <div style={{position: 'absolute', top: 262, width: 1080, display: 'flex', justifyContent: 'center', gap: 16, opacity: e, transform: `translateY(${(1 - e) * -40}px)`}}>
      <div style={{...s, color: '#fff'}}><div style={{position: 'absolute', inset: 0, transform: 'skewX(-14deg)', background: th.dark, borderBottom: `5px solid ${th.line}`}} /><svg width="28" height="26" style={{position: 'relative'}}><path d="M14 1L27 25H1Z" fill="#26c6f0" /></svg><span style={{position: 'relative'}}>{lega}</span></div>
      <div style={{...s, color: th.dark}}><div style={{position: 'absolute', inset: 0, transform: 'skewX(-14deg)', background: '#fff'}} /><span style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 12}}><Crest c={c1} />{m}<Crest c={c2} /></span></div>
    </div>
  );
};

// ---------- mascotte
const ANCH: Record<string, [number, number]> = {palmo: [311, 520], indice: [311, 520], saluto: [191, 440], giu: [190, 440]};
type Pose = [number, 'palmo' | 'indice' | 'saluto' | 'giu', 'L' | 'R' | 'C' | 'BIG'];
const Mascot: React.FC<{poses: Pose[]}> = ({poses}) => {
  const t = useT(); let i = 0; poses.forEach((p, k) => { if (t >= p[0]) i = k; });
  const X = {L: 235, R: 800, C: 560, BIG: 540}; const SC = {L: 0.94, R: 0.94, C: 1.02, BIG: 1.95};
  const cur = poses[i], prev = poses[Math.max(0, i - 1)];
  const e = i ? interpolate(t, [cur[0] - 0.01, cur[0] + 0.17], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)}) : 1;
  const x = X[prev[2]] + (X[cur[2]] - X[prev[2]]) * e, s = SC[prev[2]] + (SC[cur[2]] - SC[prev[2]]) * e;
  const dy = (cur[2] === 'BIG' ? e : prev[2] === 'BIG' ? 1 - e : 0) * 330;
  const br = Math.sin(t * 3.1) * 0.006, vel = Math.sin(Math.PI * e) * (X[cur[2]] - X[prev[2]]) / 565;
  const one = (p: Pose, o: number) => {
    const [ax, w] = ANCH[p[1]]; const flip = p[2] === 'L' ? -1 : 1;
    return o > 0 && <Img key={p[1] + o + p[0]} src={f(`m_${p[1]}.png`)} style={{position: 'absolute', width: w, height: 700, left: -ax, top: -694, transformOrigin: `${ax}px 694px`, transform: `scaleX(${flip})`, opacity: o}} />;
  };
  return (
    <div style={{position: 'absolute', left: x, top: 1912 + dy, transform: `scale(${s}, ${s * (1 + br)}) skewX(${vel * -7}deg)`, filter: `drop-shadow(0 0 14px rgba(0,0,0,.55)) brightness(1.12)${Math.abs(vel) > 0.1 ? ` blur(${Math.abs(vel) * 5}px)` : ''}`}}>
      {e < 1 && one(prev, 1 - Math.max(0, e * 2 - 1))}{one(cur, Math.min(1, e * 2))}
    </div>
  );
};

// ---------- cartellini, contatori, timbri
const QCards: React.FC<{y: number; at?: number; hot?: number; flip?: [number, string][]; th: Th}> = ({y, hot = 0, at, th}) => {
  const t = useT();
  return <>{[-1, 0, 1].map((i) => {
    const p = at === undefined ? 1 : pop(t, at + (i + 1) * 0.07);
    const sh = i === 1 ? hot : 0; const r = i * 9 + Math.sin(t * 2.6 + i * 1.4) * 4 + sh * Math.sin(t * 46) * 3;
    return <div key={i} style={{position: 'absolute', left: 540 + i * 262 - 108, top: y + Math.abs(i) * 8 + Math.sin(t * 2 + i) * 6, width: 216, height: 284, borderRadius: 24, background: sh ? `linear-gradient(180deg,#ffd400,#ff7a00)` : `linear-gradient(180deg,#ffdc1f,${Y})`, border: `9px solid ${th.dark}`, boxShadow: sh ? `0 0 ${70 * sh}px #ff7a00, inset 0 -12px 0 #c94f00` : '0 18px 34px rgba(0,0,0,.45), inset 0 -12px 0 #d9ac00', transform: `rotate(${r}deg) scale(${p * (1 + sh * 0.16)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'BC', fontWeight: 900, fontSize: 200, color: th.dark, opacity: hot && i < 1 ? 1 - hot * 0.5 : 1}}>?</div>;
  })}</>;
};
const Row5: React.FC<{n: number; at: number; y?: number; th: Th; stamp?: number; from: number}> = ({n, at, y = 1060, th, stamp, from}) => {
  const t = useT(); const e = pop(t, from, 18); const w = Math.min(150, 800 / n);
  const sp = stamp === undefined ? 0 : interpolate(t, [stamp - 0.02, stamp + 0.13], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  return (
    <div style={{position: 'absolute', left: 120, width: 840, top: y, height: 300, borderRadius: 26, background: `${th.bot}dd`, borderBottom: `9px solid ${th.line}`, transform: `scale(${0.85 + 0.15 * e})`, opacity: Math.min(1, e * 1.5), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: w * 0.12}}>
      {Array.from({length: n}, (_, i) => {
        const a = at + i * 0.075; const p = t < a ? 0 : pop(t, a, 9);
        return <svg key={i} width={w * 0.9} height={w * 1.2} viewBox="0 0 90 120" style={{overflow: 'visible', transform: `scale(${p ? 0.6 + 0.4 * p : 1}) rotate(${p ? Math.sin(t * 5 + i) * 3 : 0}deg)`}}>
          <g transform="rotate(10 45 60)"><rect x="18" y="20" width="56" height="80" rx="9" fill={p ? Y : '#ffffff14'} stroke={p ? '#fff' : '#ffffff22'} strokeWidth="13" strokeLinejoin="round" /><rect x="18" y="20" width="56" height="80" rx="9" fill={p ? Y : '#ffffff12'} stroke={p ? '#141428' : 'none'} strokeWidth="5" />{p > 0 && <path d="M26 28H60L34 70Z" fill="#ffffff66" />}</g>
          {p > 0 && <g stroke="#3fe6ff" strokeWidth="7" strokeLinecap="round" fill="none"><path d="M4 48Q-4 68 6 88" /><path d="M84 14L92 2" /><path d="M94 28L108 24" /></g>}
        </svg>;
      })}
      {sp > 0 && <div style={{position: 'absolute', transform: `rotate(-10deg) scale(${3 - 2 * sp})`, opacity: sp, border: '9px solid #e8114b', background: '#fff', color: '#e8114b', fontFamily: 'BC', fontWeight: 900, fontSize: 138, lineHeight: 1, padding: '6px 34px 12px', borderRadius: 14, boxShadow: '0 16px 40px rgba(0,0,0,.5)'}}>DIFFIDATO</div>}
    </div>
  );
};
const Count: React.FC<{name: string; to: number; dec?: number; sub: string; at: number; d: number; th: Th; x?: number; y?: number; from: number; pre?: string}> = ({name, to, dec = 0, sub, at, d, th, x = 540, y = 1010, from, pre}) => {
  const t = useT(); const e = pop(t, from, 15); const k = interpolate(t, [at, at + d * 0.75], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
  const done = pop(t, at + d * 0.75, 8); const v = (to * k).toFixed(dec).replace('.', ',');
  return (
    <div style={{position: 'absolute', left: x - 245, top: y, width: 490, height: 370, borderRadius: 34, background: '#fff', border: `9px solid ${Y}`, overflow: 'hidden', transform: `perspective(900px) rotateX(${(1 - e) * 75}deg) scale(${1 + (t > at + d * 0.75 ? Math.sin(Math.min(1, done) * Math.PI) * 0.09 : 0)})`, opacity: Math.min(1, e * 2), textAlign: 'center', fontFamily: 'BC', fontWeight: 900, color: th.dark, boxShadow: '0 24px 60px rgba(0,0,0,.5)'}}>
      <div style={{background: th.head, color: '#fff', fontSize: 62, lineHeight: '84px'}}>{name}</div>
      <div style={{fontSize: 206, lineHeight: '192px', height: 196}}>{pre && <span style={{fontSize: 92, verticalAlign: 'middle', marginRight: 14}}>{pre}</span>}{v}</div>
      <div style={{fontSize: 52, lineHeight: '58px'}}>{sub}</div>
    </div>
  );
};
const NameCard: React.FC<{n: string; x: number; y: number; w: number; h: number; at: number; col?: string; ink?: string; fs?: number; pulse?: number}> = ({n, x, y, w, h, at, col = Y, ink = '#12103f', fs, pulse = 0}) => {
  const t = useT(); if (t < at - 0.02) return null; const p = pop(t, at, 11);
  return <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, borderRadius: 24, background: col, boxShadow: `0 16px 34px rgba(0,0,0,.45), inset 0 -11px 0 rgba(0,0,0,.18), 0 0 ${pulse * 60}px ${Y}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'BC', fontWeight: 900, fontSize: fs ?? Math.min(h * 0.62, (w * 0.86) / (n.length * 0.5)), color: ink, transform: `perspective(800px) rotateX(${(1 - p) * 80}deg) scale(${0.7 + p * 0.3 + pulse * 0.07})`, paddingBottom: 8}}>{n}</div>;
};

// ---------- giocatore di spalle (maglia disegnata)
type Kit = {n: string; num: string; base: string; ink: string; trim: string; pat?: 'stripes' | 'band'; pcol?: string; hair: number; skin?: string};
const KIT: Record<string, Kit> = {
  shpendi: {n: 'SHPENDI', num: '9', base: '#f4f4f7', ink: '#14141c', trim: '#15151d', hair: 0},
  primasso: {n: 'PRIMASSO', num: '13', base: '#0e0f16', ink: '#ffffff', trim: '#1c4fd0', pat: 'stripes', pcol: '#1a46c4', hair: 1},
  delap: {n: 'DELAP', num: '19', base: '#f5f3f3', ink: '#d01024', trim: '#d01024', hair: 2},
  maguire: {n: 'MAGUIRE', num: '5', base: '#c8102e', ink: '#ffffff', trim: '#141414', hair: 0},
  kouda: {n: 'KOUDA', num: '80', base: '#f6f6f8', ink: '#15151d', trim: '#d0121f', pat: 'band', pcol: '#d0121f', hair: 1, skin: '#6b4433'},
  fusi: {n: 'FUSI', num: '8', base: '#b80f1d', ink: '#ffffff', trim: '#ffffff', hair: 2},
};
const BODY = 'M330 300 C270 322 200 340 150 372 C92 410 70 500 40 640 C28 700 16 750 10 800 L170 846 C182 790 196 740 214 700 C222 860 214 1080 196 1330 L804 1330 C786 1080 778 860 786 700 C804 740 818 790 830 846 L990 800 C984 750 972 700 960 640 C930 500 908 410 850 372 C800 340 730 322 670 300 C620 338 560 350 500 350 C440 350 380 338 330 300Z';
const HAIR = ['M394 176C380 78 432 26 500 26C568 26 620 78 606 176C602 214 588 236 572 246Q500 262 428 246C412 236 398 214 394 176Z', 'M386 178C366 72 424 12 500 14C576 12 634 72 614 178C608 216 592 232 574 240Q500 254 426 240C408 232 392 216 386 178Z', 'M392 186C374 84 412 26 474 20C524 6 592 22 610 86C622 126 616 172 604 204C594 238 586 256 572 268L548 252L530 272L506 254L482 272L458 252L430 268C412 252 400 224 392 186Z'];
const Player: React.FC<{k: string; x: number; y: number; s: number; r?: number; dim?: number}> = ({k, x, y, s, r = 0, dim = 0}) => {
  const p = KIT[k]; const id = 'pl' + k; const t = useT(); const sway = Math.sin(t * 2.2 + p.hair) * 5;
  return (
    <svg width={1000 * s} height={1340 * s} viewBox="0 0 1000 1340" style={{position: 'absolute', left: x - 500 * s, top: y, overflow: 'visible', transform: `rotate(${r}deg)`, transformOrigin: '50% 100%', filter: `drop-shadow(0 30px 50px rgba(0,0,0,.6)) brightness(${1 - dim})`}}>
      <defs>
        <clipPath id={id}><path d={BODY} /></clipPath>
        <linearGradient id={id + 's'} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".62" /><stop offset=".2" stopColor="#000" stopOpacity=".12" /><stop offset=".42" stopColor="#fff" stopOpacity=".12" /><stop offset=".75" stopColor="#000" stopOpacity=".12" /><stop offset="1" stopColor="#000" stopOpacity=".66" /></linearGradient>
        <linearGradient id={id + 'v'} x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".62" /></linearGradient>
        <linearGradient id={id + 'h'} x1="0" x2="1"><stop offset="0" stopColor="#ffb347" /><stop offset=".12" stopColor="#2a1d1a" /><stop offset=".5" stopColor="#120d10" /><stop offset=".9" stopColor="#1c1720" /><stop offset="1" stopColor="#8fb7ff" /></linearGradient>
        <linearGradient id={id + 'n'} x1="0" x2="1"><stop offset="0" stopColor="#ffb347" stopOpacity=".5" /><stop offset=".3" stopColor="#000" stopOpacity=".35" /><stop offset=".6" stopColor="#000" stopOpacity=".5" /><stop offset="1" stopColor="#000" stopOpacity=".25" /></linearGradient>
        <filter id={id + 'b'}><feGaussianBlur stdDeviation="13" /></filter>
      </defs>
      <g transform={`rotate(${sway * 0.35} 500 340)`}><path d="M426 200H574C572 262 590 300 640 330L500 372L360 330C410 300 428 262 426 200Z" fill={p.skin ?? '#d3a183'} /><path d="M426 200H574C572 262 590 300 640 330L500 372L360 330C410 300 428 262 426 200Z" fill={`url(#${id}n)`} /><path d="M386 142c-20-2-22 52 6 66zM614 142c20-2 22 52-6 66z" fill={p.skin ?? '#d3a183'} /><path d={HAIR[p.hair]} fill={`url(#${id}h)`} /><path d="M430 70C450 48 480 40 510 40M404 120C410 96 416 84 426 74M470 90Q500 78 536 88M440 130Q500 108 566 132M426 176Q500 150 578 178" stroke="#fff" strokeOpacity=".10" strokeWidth="7" fill="none" strokeLinecap="round" /></g>
      <path d="M200 1300H800L850 1760H530L500 1480L470 1760H150Z" fill={p.pat === 'stripes' ? '#0e0f16' : p.trim === '#ffffff' ? '#f1f1f1' : p.trim} /><path d="M200 1300H800L850 1760H530L500 1480L470 1760H150Z" fill={`url(#${id}s)`} />
      <g clipPath={`url(#${id})`}>
        <rect width="1000" height="1340" fill={p.base} />
        {p.pat === 'stripes' && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={40 + i * 170} width="85" height="1340" fill={p.pcol} />)}
        {p.pat === 'stripes' && <rect x="270" y="395" width="460" height="560" rx="16" fill={p.base} opacity=".94" />}
        {p.pat === 'band' && <path d="M90 1340L-60 1200L760 260H960Z" fill={p.pcol} opacity=".95" />}
        <path d="M10 800L170 846L180 800L20 752ZM990 800L830 846L820 800L980 752Z" fill={p.trim} />
        <g filter={`url(#${id}b)`} fill="none" strokeLinecap="round">
          <path d="M215 700C260 620 280 520 250 400M785 700C740 620 720 520 750 400" stroke="#000" strokeOpacity=".5" strokeWidth="30" />
          <path d={`M260 ${1000 + sway}C380 940 420 1080 560 1010S720 1090 790 1000M230 1180C360 1120 500 1230 780 1140M300 860C400 900 600 900 700 850`} stroke="#000" strokeOpacity=".28" strokeWidth="26" />
          <path d={`M290 ${1050 + sway}C400 990 460 1120 600 1060S740 1130 800 1060M330 440C420 420 580 420 670 440`} stroke="#fff" strokeOpacity=".24" strokeWidth="20" />
        </g>
        <text x="500" y="512" textAnchor="middle" fontFamily="BC" fontWeight="900" fontSize={p.n.length > 6 ? 108 : 124} letterSpacing="7" fill={p.ink} stroke={p.pat === 'band' ? p.base : 'none'} strokeWidth="14" paintOrder="stroke">{p.n}</text>
        <text x="500" y="905" textAnchor="middle" fontFamily="BC" fontWeight="900" fontSize="470" fill={p.ink} stroke={p.pat === 'band' ? p.base : 'none'} strokeWidth="22" paintOrder="stroke">{p.num}</text>
        <rect width="1000" height="1340" fill={`url(#${id}s)`} /><rect width="1000" height="1340" fill={`url(#${id}v)`} />
      </g>
      <path d="M330 300C380 338 440 350 500 350S620 338 670 300L684 322C630 366 560 380 500 380S370 366 316 322Z" fill={p.trim} />
      <path d="M330 300C270 322 200 340 150 372C92 410 70 500 40 640" fill="none" stroke="#ffc766" strokeWidth="7" strokeOpacity=".85" /><path d="M670 300C730 322 800 340 850 372C908 410 930 500 960 640" fill="none" stroke="#9cc4ff" strokeWidth="7" strokeOpacity=".7" />
    </svg>
  );
};

// ---------- arbitro in controluce col giallo
const Referee: React.FC<{up: number; s?: number}> = ({up, s = 1}) => {
  const a = -128 * (1 - up);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', transform: `translateY(150px) scale(${s})`, transformOrigin: '60% 30%', filter: 'drop-shadow(0 0 40px rgba(0,0,0,.7))'}}>
      <defs>
        <linearGradient id="rf" x1="0" x2="1"><stop offset="0" stopColor="#ffc766" /><stop offset=".045" stopColor="#23232c" /><stop offset=".5" stopColor="#0c0c12" /><stop offset=".95" stopColor="#1c1f2e" /><stop offset="1" stopColor="#8fb7ff" /></linearGradient>
        <linearGradient id="yc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff27a" /><stop offset=".5" stopColor="#ffdd00" /><stop offset="1" stopColor="#f2b400" /></linearGradient>
      </defs>
      <path d="M432 640H566C566 710 590 760 640 782L498 830L356 782C408 760 432 710 432 640Z" fill="#2a1f22" /><path d="M408 520C396 400 440 350 498 350S602 400 590 520C586 610 550 678 498 680S412 610 408 520Z" fill="url(#rf)" /><path d="M404 470C396 380 440 326 500 326S606 380 594 470C580 420 560 404 498 404S418 420 404 470Z" fill="#08080c" />
      <path d="M398 480q-18 10 -4 60M596 540q16 40 -26 62" stroke="#0a0a10" strokeWidth="13" fill="none" />
      <path d="M150 1920C140 1500 150 1160 190 980C214 870 320 806 420 772C470 806 530 806 580 772C680 806 780 870 806 980C840 1160 850 1500 844 1920Z" fill="url(#rf)" />
      <path d="M400 778Q498 830 598 778" fill="none" stroke="#e9e24a" strokeWidth="15" />
      <g transform={`rotate(${a} 742 930)`}>
        <path d="M668 900C664 760 706 560 742 400L852 420C846 590 850 780 812 950C790 1010 690 1010 668 900Z" fill="url(#rf)" /><path d="M736 440L856 458L862 400L742 384Z" fill="#e9e24a" />
        <path d="M744 392C746 330 750 300 764 270L858 286C868 320 862 360 852 408Z" fill="#8a5a45" />
        <g transform="rotate(9 810 180)"><rect x="716" y="16" width="190" height="262" rx="15" fill="url(#yc)" style={{filter: 'drop-shadow(0 0 46px rgba(255,212,0,.95))'}} /><path d="M728 28H838L728 190Z" fill="#fff" opacity=".35" /></g>
        <path d="M752 300C750 262 772 248 792 252L860 262C880 268 880 292 862 294C884 300 882 322 862 324C878 332 872 350 854 350L768 346Z" fill="#a9705a" stroke="#4a2c22" strokeWidth="4" /><path d="M800 293H862M800 323H862" stroke="#4a2c22" strokeWidth="4" />
      </g>
    </svg>
  );
};

// ---------- lavagna tattica
type Pt = [number, number, number]; // tempo, x, y  (campo 1000x1400)
const lerpP = (p: Pt[], t: number) => { const ts = p.map((q) => q[0]); const o = {...cl, easing: Easing.inOut(Easing.quad)}; return p.length < 2 ? [p[0][1], p[0][2]] : [interpolate(t, ts, p.map((q) => q[1]), o), interpolate(t, ts, p.map((q) => q[2]), o)]; };
const Disc: React.FC<{p: Pt[]; c: string; ink?: string; n?: string; r?: number; trail?: boolean; num?: string; up?: boolean}> = ({p, c, ink = '#fff', n, r = 34, trail, num, up}) => {
  const ly = up ? -r - 70 : r + 12;
  const t = useT(); const [x, y] = lerpP(p, t);
  const tr = trail ? Array.from({length: 14}, (_, i) => lerpP(p, t - i * 0.05)) : [];
  return <g>{trail && tr.slice(1).map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={r * (1 - i / 15)} fill={c} opacity={0.3 * (1 - i / 14)} />)}
    <ellipse cx={x + 7} cy={y + 12} rx={r} ry={r * 0.92} fill="#000" opacity=".4" /><circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth="6" />
    {num && <text x={x} y={y + r * 0.42} textAnchor="middle" fontFamily="BC" fontWeight="900" fontSize={r * 1.2} fill={ink}>{num}</text>}
    {n && <g><rect x={x - n.length * 15 - 16} y={y + ly} width={n.length * 30 + 32} height="58" rx="9" fill="#fff" /><text x={x} y={y + ly + 45} textAnchor="middle" fontFamily="BC" fontWeight="900" fontSize="52" fill="#12103f">{n}</text></g>}</g>;
};
const Pitch: React.FC<{children: React.ReactNode; from: number; z?: number; ox?: number; oy?: number}> = ({children, from, z = 1, ox = 500, oy = 700}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#07210f', perspective: 1700, overflow: 'hidden'}}>
      <svg width={1420} height={1988} viewBox="0 0 1000 1400" style={{position: 'absolute', left: -170, top: 150, transform: `rotateX(34deg) rotateZ(${-3 + (t - from) * 1.6}deg) scale(${(1.1 + (t - from) * 0.03) * z})`, transformOrigin: `${ox / 10}% ${oy / 14}%`, overflow: 'visible'}}>
        {Array.from({length: 18}, (_, i) => <rect key={i} x="-600" y={-400 + i * 120} width="2200" height="121" fill={i % 2 ? '#1f7a33' : '#1a6a2c'} />)}
        <g stroke="#ffffffcc" strokeWidth="7" fill="none"><rect x="20" y="20" width="960" height="1360" /><path d="M20 700H980" /><circle cx="500" cy="700" r="150" /><rect x="220" y="20" width="560" height="230" /><rect x="365" y="20" width="270" height="86" /><path d="M400 250A130 110 0 0 0 600 250" /><rect x="220" y="1150" width="560" height="230" /></g>
        {children}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,8,20,.78) 100%)'}} />
    </AbsoluteFill>
  );
};
const Burst: React.FC<{x: number; y: number; at: number; s?: number; c?: string}> = ({x, y, at, s = 1, c = Y}) => {
  const t = useT(); const k = interpolate(t, [at, at + 0.45], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); if (k <= 0 || k >= 1) return null;
  return <g>{Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2 + 0.2, r0 = 70 * s * k + 20, r1 = r0 + 110 * s * (1 - k) * (i % 2 ? 1 : 0.6); return <path key={i} d={`M${x + Math.cos(a) * r0 * 1.6} ${y + Math.sin(a) * r0 * 1.6}L${x + Math.cos(a) * r1 * 1.6} ${y + Math.sin(a) * r1 * 1.6}`} stroke={i % 3 ? c : '#fff'} strokeWidth={13 * s} strokeLinecap="round" />; })}<circle cx={x} cy={y} r={190 * s * k} fill="none" stroke="#fff" strokeWidth={12 * (1 - k)} /></g>;
};

const Flames: React.FC<{k: number}> = ({k}) => {
  const t = useT();
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: k}}>
    {Array.from({length: 13}, (_, i) => { const h = 520 + 260 * Math.sin(t * 5.1 + i * 1.9) + 90 * Math.sin(t * 11 + i); return <div key={i} style={{position: 'absolute', left: -190 + i * 98, bottom: -160, width: 290, height: Math.max(200, h), background: 'radial-gradient(ellipse at 50% 100%, #ffc21c 0%, #ff5a00aa 36%, #d3120055 58%, transparent 72%)', transform: `skewX(${Math.sin(t * 4 + i) * 9}deg)`}} />; })}
    {Array.from({length: 46}, (_, i) => { const p = (t * (0.45 + (i % 7) * 0.09) + i * 0.137) % 1; return <div key={i} style={{position: 'absolute', left: ((i * 197) % 1080) + Math.sin(t * 3 + i) * 34, top: 1900 - p * 1700, width: 5 + (i % 4) * 3, height: 5 + (i % 4) * 3, borderRadius: 9, background: i % 3 ? '#ffb02e' : '#ff6a1a', opacity: 1 - p, boxShadow: '0 0 14px #ff7a00'}} />; })}
  </AbsoluteFill>;
};
const Ball: React.FC<{x: number; y: number; s: number; r: number}> = ({x, y, s, r}) => (
  <svg width={s} height={s} viewBox="-52 -52 104 104" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, filter: 'drop-shadow(0 22px 24px rgba(0,0,0,.55))'}}><defs><radialGradient id="bl" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#fff" /><stop offset=".6" stopColor="#dfe2ec" /><stop offset="1" stopColor="#6f7690" /></radialGradient><clipPath id="bc"><circle r="50" /></clipPath></defs>
    <circle r="50" fill="url(#bl)" /><g clipPath="url(#bc)" transform={`rotate(${r})`} fill="#17172b" stroke="#17172b" strokeWidth="3"><path d="M0-17L16-5L10 14H-10L-16-5Z" />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`rotate(${i * 72})`}><path d="M0-17V-34" /><path d="M-13-38L0-34L13-38L16-56H-16Z" /></g>)}</g></svg>
);

// ---------- transizione tra scene: scivolata con sfocatura
const Sc: React.FC<{a: number; b: number; cut?: boolean; bg: React.ReactNode; children?: React.ReactNode}> = ({a, b, bg, children, cut}) => {
  const t = useT(); if (t < a || t >= b + 0.001) return null;
  const i = cut ? 1 : interpolate(t, [a, a + 0.14], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}), o = interpolate(t, [b - 0.07, b], [0, 1], cl);
  const bl = (1 - i) * 16 + o * 10;
  return <AbsoluteFill><AbsoluteFill>{bg}</AbsoluteFill><AbsoluteFill style={{transform: `translateX(${(1 - i) * 150 - o * 90}px)`, opacity: Math.min(1, 0.15 + i) * (1 - o * 0.7), filter: bl > 0.3 ? `blur(${bl}px)` : undefined}}>{children}</AbsoluteFill></AbsoluteFill>;
};
const Flash: React.FC<{at: number; k?: number}> = ({at, k = 0.45}) => { const t = useT(); const o = interpolate(t, [at, at + 0.05, at + 0.28], [0, k, 0], cl); return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null; };
const PunchIn: React.FC<{a: number; children: React.ReactNode; k?: number}> = ({a, children, k = 0.035}) => { const t = useT(); return <AbsoluteFill style={{transform: `scale(${1 + Math.max(0, 0.24 * Math.exp(-(t - a) * 10)) + (t - a) * k * 1.6})`}}>{children}</AbsoluteFill>; };
const Wipe: React.FC<{at: number; th: Th}> = ({at, th}) => {
  const t = useT(); const k = (t - at + 0.17) / 0.42; if (k <= 0 || k >= 1) return null;
  return <>{[th.line, Y, th.dark2].map((c, i) => <div key={i} style={{position: 'absolute', top: -60, height: 2040, width: 420 - i * 70, left: 1500 - k * 2700 + i * 330, background: c, transform: 'skewX(-14deg)'}} />)}</>;
};
const shake = (t: number, at: number, k = 22) => (t < at || t > at + 0.5 ? 'none' : `translate(${Math.sin(t * 95) * k * (1 - (t - at) * 2)}px, ${Math.cos(t * 83) * k * (1 - (t - at) * 2)}px)`);

const G1 = J.gap[0][0], G2 = J.gap[1][0], G3 = J.gap[2][0], SCH = J.gap[2][1] - G3 > 0.5, RK = SCH ? G3 + 1.45 : 1e3, RK2 = RK + 2; // SCH: versione lunga con schede e classifica
const CES: [string, string] = ['#fff', '#15151d'], PIS: [string, string] = ['#0e0f16', '#1c4fd0'], UTD: [string, string] = ['#c8102e', '#ffd400'], FOR: [string, string] = ['#d01024', '#fff'], MAN: [string, string] = ['#fff', '#d0121f'], PAD: [string, string] = ['#fff', '#b80f1d'];

export const Motb: React.FC = () => {
  const t = useT();
  const s = {A2: T(0, 7), B: T(1, 0) - 0.06, C: T(2, 0) - 0.1, C2: T(2, 2) + 0.12, D: T(3, 0) - 0.1, D2: T(3, 3) - 0.02, D3: T(3, 6) - 0.02, E: T(4, 0) - 0.08, E2: T(4, 3) - 0.03, F: T(5, 0) - 0.1, F2: T(5, 7) - 0.02, G: T(6, 0) - 0.1,
    H: T(7, 0) - 0.12, H2: T(7, 2) + 0.1, I: T(8, 0) - 0.1, I2: T(8, 4) - 0.02, I3: T(8, 10) - 0.08, K: T(9, 0) - 0.1, K2: T(9, 7) - 0.03, L: T(10, 0) - 0.12, L2: T(10, 4) - 0.1, L3: T(10, 5) + 0.1, M: T(11, 0) - 0.1, N: T(12, 0) - 0.06, N2: T(12, 5) - 0.02, N3: T(12, 10) - 0.02, O: T(13, 0) - 0.1, P: T(14, 0) - 0.08, Q: J.gap[2][1], R: T(16, 0) - 0.06};
  const END = MOTB_FRAMES / 30, VT = J.dur + 0.5;
  const up = t < 0.05 ? 1 : 1; const wob = Math.sin(t * 7) * 0.012;
  const ferma = T(13, 9), clash = T(9, 6), slam = T(14, 4);
  const big = (k: string, a: number, dir = 1) => <PunchIn a={a}><Player k={k} x={540 - dir * (46 + (t - a) * 34)} y={478} s={1.2} r={dir * (1.5 - (t - a) * 1.2)} /></PunchIn>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={f('audio.m4a')} />
      {/* APERTURA */}
      <Sc a={0} b={s.A2} cut bg={<><Bg th={PRE} photo={1} from={0} /><PunchIn a={-0.02} k={0.03}><AbsoluteFill style={{transform: `rotate(${wob * 40}deg)`}}><Referee up={Math.min(up, 1 + wob)} s={1.02} /></AbsoluteFill></PunchIn><AbsoluteFill style={{background: 'linear-gradient(180deg,transparent 30%,rgba(23,0,25,.75) 90%)'}} /></>}>
        <Cap th={PRE} y={760} at={-1} a={[['TRE', 0, 0], ['GIOCATORI', 0, 1]]} b={[['RISCHIANO', 0, 4], ['IL', 0, 5], ['CARTELLINO', 0, 6]]} /><QCards y={1040} th={PRE} />
      </Sc>
      <Sc a={s.A2} b={s.B} bg={<Bg th={PRE} from={s.A2} />}>
        <Cap th={PRE} a={[['E', 0, 7], ['IL', 0, 8], ['TERZO', 0, 9]]} b={[['È', 0, 10], ['QUELLO', 0, 11], ['CHE', 0, 12], ['NON', 0, 13], ['PERDONA', 0, 14]]} />
        <QCards y={1040} th={PRE} hot={interpolate(t, [T(0, 13), T(0, 14)], [0, 1], cl)} />
      </Sc>
      <Sc a={s.B} b={s.C} bg={<Bg th={PRE} from={s.B} />}><Cap th={PRE} y={330} a={[['ASCOLTATE', 1, 0], ['BENE', 1, 1]]} /></Sc>

      {/* DUELLO 1 */}
      <Sc a={s.C} b={s.C2} cut bg={<><Bg th={BLU} photo={1} from={s.C} />{big('shpendi', s.C)}</>}><Cap th={BLU} y={742} a={[['PRIMO:', 2, 0]]} b={[['SHPENDI', 2, 1]]} /></Sc>
      <Sc a={s.C2} b={s.D} cut bg={<><Bg th={BLU} photo={1} from={s.C2} />{big('primasso', s.C2, -1)}</>}><Cap th={BLU} y={742} at={s.C2} a={[['CONTRO', 2, 2]]} b={[['PRIMASSO', 2, 3]]} /></Sc>
      <Sc a={s.D} b={s.D3} bg={<Bg th={BLU} from={s.D} who="shpendi" />}>
        {t < s.D2 ? <Cap th={BLU} a={[['SHPENDI', 3, 0]]} b={[['È', 3, 1], ['DIFFIDATO', 3, 2]]} /> : <Cap th={BLU} a={[['HA', 3, 3]]} b={[['4', 3, 4], ['GIALLI', 3, 5]]} />}
        <Row5 n={4} at={T(3, 4)} th={BLU} from={s.D} stamp={t < s.D2 ? T(3, 2) + 0.05 : undefined} />
      </Sc>
      <Sc a={s.D3} b={s.E} bg={<Bg th={BLU} from={s.D3} who="shpendi" />}><Cap th={BLU} a={[['E', 3, 6], ['39', 3, 7], ['FALLI', 3, 8]]} b={[['COMMESSI', 3, 9]]} /><Count name="SHPENDI" to={39} sub="FALLI COMMESSI" at={T(3, 7)} d={0.7} th={BLU} from={s.D3} /></Sc>
      <Sc a={s.E} b={s.F} cut bg={<AbsoluteFill style={{transform: shake(t, T(4, 8), 14)}}><Pitch from={s.E} z={t < s.E2 ? 1 : 1.35} ox={575} oy={620}>
        {[[180, 330], [820, 320]].map(([x, y], i) => <Disc key={i} p={[[0, x, y]]} c="#1c4fd0" />)}
        <Disc p={[[s.E, 365, 395], [s.E + 0.9, 330, 372]]} c="#1c4fd0" num="" /><Disc p={[[s.E, 640, 400], [s.E + 1.1, 640, 420], [T(4, 8), 610, 450]]} c="#1c4fd0" up n="PRIMASSO" num="13" r={44} />
        <circle {...(() => { const [x, y] = lerpP([[s.E, 400, 460], [s.E + 0.5, 400, 460], [s.E + 0.95, 610, 480], [T(4, 8), 585, 530], [T(4, 8) + 0.4, 420, 800]], t); return {cx: x, cy: y}; })()} r="17" fill="#fff" stroke="#111" strokeWidth="5" />
        <Disc trail p={[[s.E, 470, 900], [s.E + 0.55, 420, 590], [s.E + 1.1, 580, 640], [T(4, 8), 560, 560]]} c={Y} ink="#12103f" n="SHPENDI" num="9" r={50} />
        <Burst x={575} y={505} at={T(4, 8)} /></Pitch></AbsoluteFill>}><Cap th={BLU} y={356} a={[['PRESSA', 4, 0], ['I', 4, 1], ['CENTRALI', 4, 2]]} b={[['NON', 4, 4], ['TIRA', 4, 5], ['MAI', 4, 6], ['INDIETRO', 4, 7], ['LA', 4, 8], ['GAMBA', 4, 9]]} /></Sc>
      <Sc a={s.F} b={s.F2} bg={<Bg th={BLU} from={s.F} who="primasso" />}><Cap th={BLU} a={[['PRIMASSO', 5, 0], ['NE', 5, 1], ['HA', 5, 2], ['GIÀ', 5, 3]]} b={[['5', 5, 4], ['GIALLI', 5, 6]]} /><Row5 n={5} at={T(5, 4)} th={BLU} from={s.F} /></Sc>
      <Sc a={s.F2} b={s.G} bg={<Bg th={BLU} from={s.F2} who="primasso" />}><Cap th={BLU} a={[['E', 5, 7], ['23', 5, 8], ['FALLI', 5, 9]]} /><Count name="PRIMASSO" to={23} sub="FALLI COMMESSI" at={T(5, 8)} d={0.5} th={BLU} from={s.F2} /></Sc>
      <Sc a={s.G} b={G1} bg={<><Bg th={HOT} from={s.G} /><Flames k={interpolate(t, [T(6, 3) - 0.1, T(6, 3) + 0.3], [0, 0.85], cl)} /></>}>
        <Cap th={BLU} a={[['QUESTO', 6, 0], ['DUELLO', 6, 1]]} b={[['SI', 6, 2], ['ACCENDE', 6, 3], ['DA', 6, 4], ['SOLO', 6, 5]]} /><Versus a="SHPENDI" b="PRIMASSO" at={s.G} hit={T(6, 3)} ca="#f4f4f7" ia="#14141c" cb="#1c4fd0" ib="#fff" />
      </Sc>

      {/* DUELLO 2 */}
      <Sc a={s.H} b={s.H2} cut bg={<><Bg th={PRE} photo={1} from={s.H} />{big('delap', s.H)}</>}><Cap th={PRE} y={742} a={[['SECONDO:', 7, 0]]} b={[['DELAP', 7, 1]]} /></Sc>
      <Sc a={s.H2} b={s.I} cut bg={<><Bg th={PRE} photo={1} from={s.H2} />{big('maguire', s.H2, -1)}</>}><Cap th={PRE} y={742} at={s.H2} a={[['CONTRO', 7, 2]]} b={[['MAGUIRE', 7, 3]]} /></Sc>
      <Sc a={s.I} b={s.I2} bg={<Bg th={PRE} from={s.I} who="delap" />}><Cap th={PRE} a={[['DELAP', 8, 0], ['HA', 8, 1]]} b={[['5', 8, 2], ['GIALLI', 8, 3]]} /><Row5 n={5} at={T(8, 2)} th={PRE} from={s.I} /></Sc>
      <Sc a={s.I2} b={s.I3} bg={<Bg th={PRE} from={s.I2} who="delap" />}><Cap th={PRE} a={[['E', 8, 4], ['30', 8, 5], ['FALLI', 8, 6]]} b={[['IN', 8, 7], ['14', 8, 8], ['PARTITE', 8, 9]]} /><Count name="DELAP" to={30} sub="FALLI IN 14 PARTITE" at={T(8, 5)} d={0.6} th={PRE} from={s.I2} /></Sc>
      <Sc a={s.I3} b={s.K} bg={<Bg th={PRE} from={s.I3} who="delap" />}><Cap th={PRE} a={[['PIÙ', 8, 10], ['DI', 8, 11], ['2', 8, 12]]} b={[['A', 8, 13], ['PARTITA', 8, 14]]} /><Count name="DELAP" to={2.1} dec={1} sub="FALLI A PARTITA" at={T(8, 10)} d={0.5} th={PRE} from={s.I3} /></Sc>
      <Sc a={s.K} b={s.K2} cut bg={(() => {
        const k = interpolate(t, [s.K, clash - 0.32, clash], [0, 0.18, 1], cl), rb = interpolate(t, [clash, clash + 0.16, clash + 0.5], [0, 1, 0.75], cl);
        return <AbsoluteFill style={{transform: shake(t, clash, 26)}}><Bg th={PRE} photo={1} from={s.K} /><Player k="delap" x={185 + k * 65 - rb * 42} y={560 - k * 20} s={0.78} r={k * 7 - rb * 5} /><Player k="maguire" x={895 - k * 65 + rb * 42} y={540 - k * 20} s={0.82} r={-k * 7 + rb * 5} /><svg width="1080" height="1920" style={{position: 'absolute'}}><Burst x={540} y={930} at={clash} s={1.5} /></svg></AbsoluteFill>;
      })()}><Cap th={PRE} y={400} a={[['CONTRO', 9, 0], ['MAGUIRE', 9, 1]]} b={[['SARÀ', 9, 2], ['UNA', 9, 3], ['GUERRA', 9, 4], ['DI', 9, 5], ['SPALLE', 9, 6]]} /></Sc>
      <Sc a={s.K2} b={G2} cut bg={(() => {
        const k = t - s.K2; const by = k < 0.42 ? 200 + 1150 * (k / 0.42) ** 2 : 1350 - Math.abs(Math.sin((k - 0.42) * 5.4)) * 420 * Math.exp(-(k - 0.42) * 1.2);
        return <><Bg th={PRE} photo={1} from={s.K2} /><Player k="delap" x={175 + k * 20} y={620} s={0.72} r={5} dim={0.25} /><Player k="maguire" x={905 - k * 20} y={600} s={0.75} r={-5} dim={0.25} /><Ball x={540 + Math.sin(k * 3) * 18} y={by} s={250} r={k * 260} /></>;
      })()}><Cap th={PRE} y={400} a={[['E', 9, 7], ['SECONDI', 9, 8]]} b={[['PALLONI', 9, 9]]} /></Sc>

      {/* DUELLO 3 */}
      <Sc a={s.L} b={s.L2} bg={<><Bg th={HOT} from={s.L} /><Flames k={interpolate(t, [T(10, 1), T(10, 3) + 0.1], [0.25, 1], cl)} /></>}><Cap th={BLU} a={[['TERZO:', 10, 0]]} b={[['IL', 10, 1], ['PIÙ', 10, 2], ['CALDO', 10, 3]]} /><HotCard at={s.L} hit={T(10, 3)} /></Sc>
      <Sc a={s.L2} b={s.L3} cut bg={<><Bg th={HOT} photo={1} from={s.L2} />{big('kouda', s.L2)}<Flames k={0.35} /></>}><Cap th={BLU} y={800} b={[['KOUDA', 10, 4]]} /></Sc>
      <Sc a={s.L3} b={s.M} cut bg={<><Bg th={HOT} photo={1} from={s.L3} />{big('fusi', s.L3, -1)}<Flames k={0.35} /></>}><Cap th={BLU} y={742} at={s.L3} a={[['CONTRO', 10, 5]]} b={[['FUSI', 10, 6]]} /></Sc>
      <Sc a={s.M} b={s.N} bg={<Bg th={BLU} from={s.M} who="kouda" />}><Cap th={BLU} a={[['KOUDA', 11, 0], ['SUBISCE', 11, 1]]} b={[['QUASI', 11, 2], ['30', 11, 3], ['FALLI', 11, 4]]} /><Count name="KOUDA" pre="QUASI" to={30} sub="FALLI SUBITI" at={T(11, 2)} d={0.8} th={BLU} from={s.M} /></Sc>
      <Sc a={s.N} b={s.N2} bg={<Bg th={BLU} from={s.N} who="fusi" />}><Cap th={BLU} a={[['FUSI', 12, 0], ['NE', 12, 1], ['HA', 12, 2], ['COMMESSI', 12, 3]]} b={[['37', 12, 4]]} /><Count name="FUSI" to={37} sub="FALLI COMMESSI" at={T(12, 3)} d={0.85} th={BLU} from={s.N} /></Sc>
      <Sc a={s.N2} b={s.O} bg={<Bg th={HOT} from={s.N2} who="fusi" />}>
        {t < s.N3 ? <Cap th={BLU} a={[['E', 12, 5], ['HA', 12, 6], ['GIÀ', 12, 7]]} b={[['7', 12, 8], ['GIALLI', 12, 9]]} /> : <Cap th={BLU} a={[['IN', 12, 10], ['POCO', 12, 11], ['PIÙ', 12, 12], ['DI', 12, 13]]} b={[['1000', 12, 14], ['MINUTI', 12, 15]]} />}<Row5 n={7} at={T(12, 8) - 0.08} th={BLU} from={s.N2} /></Sc>
      <Sc a={s.O} b={s.P} cut bg={<AbsoluteFill style={{transform: shake(t, ferma, 20)}}><Pitch from={s.O} z={1 + interpolate(t, [T(13, 7), ferma + 0.1], [0, 0.32], cl)} ox={540} oy={690}>
        {[[170, 520], [400, 470], [620, 470], [850, 520]].map(([x, y], i) => <Disc key={i} p={[[0, x, y]]} c="#b80f1d" r={30} />)}{[[230, 860], [780, 860]].map(([x, y], i) => <Disc key={i} p={[[0, x, y]]} c="#b80f1d" r={30} />)}
        <g opacity={interpolate(t, [T(13, 4) - 0.1, T(13, 6)], [0, 1], cl)}><path d="M60 560H940M60 815H940" stroke={Y} strokeWidth="8" strokeDasharray="26 20" /><rect x="60" y="564" width="880" height="247" fill={Y} opacity=".17" /></g>
        <Disc trail p={[[s.O, 520, 960], [T(13, 2), 470, 760], [T(13, 3), 440, 710], [T(13, 4) + 0.1, 520, 660], [T(13, 6) + 0.3, 575, 655], [ferma, 590, 640], [ferma + 0.3, 610, 650]]} c="#f6f6f8" ink="#d0121f" n="KOUDA" num="80" r={48} />
        <circle {...(() => { const [x, y] = lerpP([[s.O, 700, 1180], [T(13, 2), 505, 720], [T(13, 3), 480, 670], [T(13, 4) + 0.1, 560, 605], [ferma, 632, 590], [ferma + 0.4, 800, 430]], t); return {cx: x, cy: y}; })()} r="17" fill="#fff" stroke="#111" strokeWidth="5" />
        <Disc trail p={[[s.O, 730, 800], [T(13, 6), 750, 780], [ferma, 672, 672], [ferma + 0.3, 660, 668]]} c={Y} ink="#12103f" n={t < ferma ? 'FUSI' : undefined} num="8" r={50} />
        <Burst x={640} y={650} at={ferma} s={1.1} /></Pitch></AbsoluteFill>}>{t < T(13, 7) - 0.03 ? <Cap th={BLU} y={356} a={[['SE', 13, 0], ['KOUDA', 13, 1], ['SI', 13, 2], ['GIRA', 13, 3]]} b={[['TRA', 13, 4], ['LE', 13, 5], ['LINEE', 13, 6]]} /> : <Cap th={BLU} y={356} a={[['FUSI', 13, 7]]} b={[['LO', 13, 8], ['FERMA', 13, 9]]} />}</Sc>
      <Sc a={s.P} b={G3} cut bg={<AbsoluteFill style={{transform: shake(t, slam, 24)}}><Bg th={HOT} photo={1} from={s.P} />{t < slam ? <PunchIn a={s.P}><Player k="fusi" x={600} y={478} s={1.2} /></PunchIn> : <><Flames k={0.5} /><PunchIn a={slam}><Referee up={interpolate(t, [slam, slam + 0.16], [0.35, 1], {...cl, easing: Easing.out(Easing.back(1.6))})} s={1.06} /></PunchIn></>}</AbsoluteFill>}><Cap th={BLU} y={742} a={[['IN', 14, 0], ['UN', 14, 1], ['MODO', 14, 2]]} b={[['O', 14, 3], ["NELL'ALTRO", 14, 4]]} /></Sc>

      {/* SCHEDE LAMPO a fine duello */}
      {SCH && ([['shpendi', 'SHPENDI', 'DIFFIDATO', 4, 39, BLU, G1, s.H], ['delap', 'DELAP', 'PIÙ DI 2 A PARTITA', 5, 30, PRE, G2, s.L], ['fusi', 'FUSI', 'IL PIÙ CALDO', 7, 37, BLU, G3, RK]] as [string, string, string, number, number, Th, number, number][]).map(([k, n, d, g, fl, th, a, b], i) => (
        <Sc key={k} a={a} b={b} cut bg={<><Bg th={i === 2 ? HOT : th} photo={1} from={a} /><PunchIn a={a}><Player k={k} x={540} y={500} s={1.2} dim={0.35} /></PunchIn>{i === 2 && <Flames k={0.5} />}<AbsoluteFill style={{background: `linear-gradient(180deg, transparent 30%, ${th.bot}cc 62%)`}} /></>}>
          <Plate w={[`${i + 1}.`, n]} at={[a, a]} y={640} th={th} max={120} /><Plate w={d.split(' ')} at={d.split(' ').map((_, q) => a + 0.12 + q * 0.05)} y={800} dark th={th} />
          <Count name="GIALLI" to={g} sub="PRESI" at={a + 0.1} d={0.4} th={th} from={a} x={285} y={960} /><Count name="FALLI" to={fl} sub="COMMESSI" at={a + 0.12} d={0.5} th={th} from={a + 0.06} x={795} y={960} /></Sc>))}
      {/* CLASSIFICA */}
      <Sc a={RK} b={RK2} bg={<Bg th={BLU} from={RK} />}><Cap th={BLU} y={400} at={RK + 0.05} a={[['CHI', 0, 0], ['FA', 0, 0], ['PIÙ', 0, 0], ['FALLI?', 0, 0]]} /><Rank at={RK + 0.12} rows={[['DELAP', 30], ['FUSI', 37], ['SHPENDI', 39]]} max={39} /></Sc>
      <Sc a={RK2} b={s.Q} bg={<Bg th={HOT} from={RK2} />}><Cap th={BLU} y={400} at={RK2 + 0.05} a={[['CHI', 0, 0], ['HA', 0, 0], ['PIÙ', 0, 0], ['GIALLI?', 0, 0]]} /><Rank at={RK2 + 0.12} rows={[['SHPENDI', 4], ['DELAP', 5], ['FUSI', 7]]} max={7} /></Sc>

      {/* FINALE */}
      <Sc a={s.Q} b={END + 1} bg={<Bg th={BLU} from={s.Q} />}>
        {(['SHPENDI', 'DELAP', 'FUSI'] as const).map((n, i) => <NameCard key={n} n={n} x={212 + i * 328} y={300} w={306} h={152} at={T(15, [0, 1, 3][i])} fs={82} pulse={t >= VT ? (Math.floor((t - VT) * 5.5) % 3 === i ? 1 : 0) : Math.max(0, Math.sin((t - T(15, 4)) * 7 - i * 1.1)) * (t > T(15, 4) && t < s.R ? 1 : 0)} />)}
        <Cap th={BLU} y={545} a={[['CHI', 15, 4], ['PRENDE', 15, 5]]} b={[['IL', 15, 6], ['GIALLO', 15, 7], ['OGGI?', 15, 8]]} />
        {t >= VT && [0, 1, 2].map((i) => { const on = Math.floor((t - VT) * 5.5) % 3 === i; const p = pop(t, VT + 0.12 + i * 0.08, 10); return <div key={i} style={{position: 'absolute', left: 212 + i * 328 - 52, top: 430, width: 104, height: 104, borderRadius: 60, background: on ? '#fff' : '#0b0b56', border: `7px solid ${on ? Y : '#fff'}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: 'BC', fontWeight: 900, fontSize: 78, lineHeight: '84px', color: on ? '#0b0b56' : '#fff', transform: `scale(${p * (on ? 1.18 : 1)})`, boxShadow: '0 12px 26px rgba(0,0,0,.5)'}}>{i + 1}</div>; })}
        {t > s.R && <Cta at={s.R} vt={VT} />}
      </Sc>

      {t > s.C && t < s.H - 0.03 && <Pills lega="SERIE B" m="CESENA - PISA" c1={CES} c2={PIS} th={BLU} from={s.C} />}
      {t >= s.H && t < s.L - 0.03 && <Pills lega="PREMIER" m="MAN UNITED - FOREST" c1={UTD} c2={FOR} th={PRE} from={s.H} />}
      {t >= s.L && t < slam && <Pills lega="SERIE B" m="MANTOVA - PADOVA" c1={MAN} c2={PAD} th={BLU} from={s.L} />}
      {SCH && t >= G3 && t < RK && <Pills lega="SERIE B" m="MANTOVA - PADOVA" c1={MAN} c2={PAD} th={BLU} from={G3 - 1} />}
      {[[s.C, BLU], [s.H, PRE], [s.L, HOT], [RK, BLU], [s.Q, BLU]].map(([a, th], i) => <Wipe key={i} at={a as number} th={th as Th} />)}
      <Mascot poses={[[0, 'indice', 'R'], [s.A2, 'palmo', 'L'], [T(0, 13), 'indice', 'L'], [s.B, 'saluto', 'BIG'], [s.C, 'palmo', 'R'], [s.C2, 'palmo', 'L'], [s.D, 'indice', 'R'], [s.D3, 'palmo', 'L'], [s.E, 'indice', 'R'], [s.F, 'palmo', 'R'], [s.F2, 'indice', 'L'], [s.G, 'palmo', 'L'], ...(SCH ? [[G1, 'indice', 'R'] as Pose] : []), [s.H, 'palmo', 'R'], [s.H2, 'indice', 'L'], [s.I, 'palmo', 'R'], [s.I2, 'indice', 'L'], [s.I3, 'palmo', 'L'], [s.K, 'indice', 'R'], [s.K2, 'palmo', 'R'], ...(SCH ? [[G2, 'indice', 'L'] as Pose] : []), [s.L, 'palmo', 'L'], [s.L2, 'palmo', 'R'], [s.L3, 'palmo', 'L'], [s.M, 'indice', 'R'], [s.N, 'palmo', 'L'], [s.N2, 'indice', 'L'], [s.O, 'palmo', 'R'], [T(13, 7), 'indice', 'R'], [s.P, 'indice', 'L'], ...(SCH ? [[G3, 'indice', 'R'], [RK, 'indice', 'L'], [RK2, 'indice', 'R']] as Pose[] : []), [s.Q, 'palmo', 'C'], [T(15, 4), 'indice', 'C'], [VT, 'indice', 'C'], [VT + 1.3, 'saluto', 'C']]} />
      {[s.C, s.C2, s.E2, s.H, s.H2, s.L2, s.L3, ...(SCH ? [G1, G2, G3] : [])].map((a) => <Flash key={a} at={a - 0.03} k={0.5} />)}
      {[T(3, 7) + 0.52, T(5, 8) + 0.38, T(8, 5) + 0.45, T(12, 3) + 0.64, clash, ferma, slam].map((a) => <Flash key={a} at={a} k={0.26} />)}
      <AbsoluteFill style={{backgroundImage: `url(${f('grain.png')})`, backgroundPosition: `${(Math.floor(t * 15) * 137) % 480}px ${(Math.floor(t * 15) * 211) % 480}px`, opacity: 0.07, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};

const Versus: React.FC<{a: string; b: string; at: number; hit: number; ca: string; ia: string; cb: string; ib: string}> = ({a, b, at, hit, ca, ia, cb, ib}) => {
  const t = useT(); const p = pop(t, at + 0.1, 14); const k = pop(t, at + 0.35, 9);
  return <div style={{transform: shake(t, hit, 12)}}>
    {[[a, ca, ia, -1], [b, cb, ib, 1]].map(([n, c, i, d]) => <div key={String(n)} style={{position: 'absolute', left: 540 + Number(d) * 268 - 230, top: 1050, width: 460, height: 230, borderRadius: 28, background: `linear-gradient(180deg, ${c}, ${c}dd)`, border: '7px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'BC', fontWeight: 900, fontSize: 90, color: String(i), transform: `translateX(${Number(d) * (1 - p) * 640}px)`, boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 ${t > hit ? 60 : 0}px #ff8a00`}}>{n}</div>)}
    <div style={{position: 'absolute', left: 540 - 54, top: 1165 - 54, width: 108, height: 108, background: Y, border: '8px solid #0b0b56', boxSizing: 'border-box', transform: `scale(${k * (1 + (t > hit ? Math.sin(t * 14) * 0.06 : 0))}) rotate(45deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{transform: 'rotate(-45deg)', fontFamily: 'BC', fontWeight: 900, fontSize: 60, color: '#0b0b56'}}>VS</span></div>
  </div>;
};
const Rank: React.FC<{at: number; rows: [string, number][]; max: number}> = ({at, rows, max}) => {
  const t = useT();
  return <>{rows.map(([n, v], i) => {
    const a = at + i * 0.13, e = interpolate(t, [a, a + 0.14], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); const g = interpolate(t, [a + 0.1, at + 1.05], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
    const win = i === rows.length - 1, w = pop(t, at + 1.05, 8) * (win && t > at + 1.05 ? 1 : 0);
    return <div key={n} style={{position: 'absolute', left: 80, width: 920, top: 590 + i * 236, height: 206, opacity: e, transform: `translateX(${(1 - e) * 220}px) scale(${1 + w * 0.035})`}}>
      <div style={{position: 'absolute', inset: 0, transform: 'skewX(-8deg)', background: '#04062acc', borderBottom: '7px solid #2fe0d0', overflow: 'hidden'}}><div style={{position: 'absolute', inset: 0, width: `${(v / max) * g * 100}%`, background: win && w > 0 ? 'linear-gradient(90deg,#ffd400,#ff9a00)' : 'linear-gradient(90deg,#1b2fd0,#3f7bff)'}} /></div>
      <div style={{position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 200, padding: '0 56px', fontFamily: 'BC', fontWeight: 900, color: win && w > 0 ? '#12103f' : '#fff'}}><span style={{fontSize: 108}}>{n}</span><span style={{fontSize: 168}}>{Math.round(v * g)}</span></div>
    </div>;
  })}</>;
};
const HotCard: React.FC<{at: number; hit: number}> = ({at, hit}) => {
  const t = useT(); const p = pop(t, at + 0.1, 10); const h = interpolate(t, [hit - 0.4, hit], [0, 1], cl);
  return <div style={{position: 'absolute', left: 540 - 135, top: 985, width: 270, height: 360, borderRadius: 30, border: '10px solid #0b0b56', boxSizing: 'border-box', background: `linear-gradient(180deg,#ffdf2b,${h > 0.5 ? '#ff7a00' : Y})`, boxShadow: `inset 0 -14px 0 #c9780088, 0 0 ${120 * h}px ${30 * h}px #ff6a00`, transform: `scale(${p * (1 + h * 0.08)}) rotate(${Math.sin(t * 3) * 4 + h * Math.sin(t * 50) * 2.5}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'BC', fontWeight: 900, fontSize: 250, color: '#0b0b56'}}>?</div>;
};
const Cta: React.FC<{at: number; vt: number}> = ({at, vt}) => {
  const t = useT(); const e = interpolate(t, [at, at + 0.22], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); const w = (i: number) => interpolate(t, [T(16, i) - 0.02, T(16, i) + 0.1], [0, 1], cl);
  const tap = vt + 1.3, b = interpolate(t, [vt + 0.35, vt + 0.55], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); const on = t > tap;
  const px = interpolate(t, [tap - 0.8, tap - 0.1], [980, 735], {...cl, easing: Easing.inOut(Easing.cubic)}), py = interpolate(t, [tap - 0.8, tap - 0.1], [1330, 1135], {...cl, easing: Easing.inOut(Easing.cubic)});
  return <>
    <div style={{position: 'absolute', left: 170, top: 785, width: 740, height: 252, transform: `translateX(${(1 - e) * 160}px)`, opacity: e, filter: e < 1 ? `blur(${(1 - e) * 14}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1b1ba6,#101070)', borderBottom: '7px solid #2fe0d0', transform: 'skewX(-6deg)'}} />
      <div style={{position: 'relative', textAlign: 'center', fontFamily: 'BC', fontWeight: 900}}><div style={{fontSize: 82, lineHeight: '100px', color: '#fff', opacity: w(0)}}>{t < vt ? 'DITEMELO' : 'SCRIVI NEI COMMENTI'}</div><div style={{fontSize: 122, lineHeight: '126px', color: Y, whiteSpace: 'nowrap'}}>{t < vt ? <><span style={{opacity: w(1)}}>NEI </span><span style={{opacity: w(2)}}>COMMENTI</span></> : <span style={{display: 'inline-block', transform: `scale(${0.6 + 0.4 * pop(t, vt, 9)})`}}>1, 2 O 3</span>}</div></div>
    </div>
    <div style={{position: 'absolute', top: 1090, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: b, transform: `translateX(${(1 - b) * 90}px)`}}>
      <span style={{fontFamily: 'BC', fontWeight: 900, fontSize: 84, lineHeight: '90px', color: '#fff', letterSpacing: 2}}>MOTB</span>
      <div style={{width: 270, textAlign: 'center', borderRadius: 14, background: on ? '#ffffff30' : '#fe2c55', color: '#fff', fontFamily: 'BC', fontWeight: 700, fontSize: 52, lineHeight: '82px', transform: `scale(${1 - 0.1 * Math.max(0, 1 - Math.abs(t - tap) * 9)})`}}>{on ? '✓ Segui già' : 'Segui'}</div>
    </div>
    <div style={{position: 'absolute', left: px - 34, top: py - 34, width: 68, height: 68, borderRadius: 40, background: '#ffffffdd', border: '5px solid #ffffff', boxShadow: '0 6px 20px rgba(0,0,0,.4)', opacity: interpolate(t, [tap - 0.8, tap - 0.6, tap + 0.3, tap + 0.5], [0, 1, 1, 0], cl), transform: `scale(${1 - 0.25 * Math.max(0, 1 - Math.abs(t - tap) * 8)})`}} />
  </>;
};
