import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, random, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

/**
 * "Si stanno spegnendo le luci" — stesso concetto del reel di "Ti Dirò" (campi di colore pieni che
 * cambiano a tempo, scritte larghe che scattano, corsivi, una figura per ogni frase, cornice con barra),
 * ma con la notte di questa canzone: le finestre che si spengono, la luna, l'aureola che si rompe,
 * il cimitero di bicchieri all'alba, le sirene rosso/blu, la strada di casa che si allontana.
 */

export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const DURATION = data.duration;
export const NOTTE_FRAMES = Math.round(DURATION * FPS);
type Word = {text: string; line: number; start: number};
const WORDS = data.words as Word[];
const BEATS = data.beats as number[];

// notte → sirene → alba
const C = {
  night: '#07091A',
  navy: '#111A44',
  violet: '#2B1D5C',
  paper: '#F3ECE2',
  lamp: '#FFC65C', // luce delle finestre
  red: '#FF2E4D', // sirena
  blue: '#2E6BFF', // sirena
  dawnPink: '#F4A3B4',
  dawnAmber: '#FFB067',
  glass: '#BFE6F2',
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const prog = (g: number, a: number, b: number) => clamp((g - a) / (b - a));
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const easeIn = (t: number) => t ** 3;
const beatPulse = (t: number, k = 10) => {
  let last = -10;
  for (const b of BEATS) {
    if (b <= t + 0.01) last = b;
    else break;
  }
  return Math.exp(-(t - last) * k);
};
const lastBeat = (t: number) => BEATS.filter((b) => b <= t + 0.01).length;
const at = (text: string, line: number, n = 0) => WORDS.filter((w) => w.line === line && w.text.toLowerCase() === text.toLowerCase())[n].start;

const WIDE = '"NUnb", sans-serif';
const SERIF = '"NPlay", serif';
const MONO = '"NMono", monospace';
const useFonts = () => {
  const [handle] = useState(() => delayRender('font Notte'));
  useEffect(() => {
    Promise.all([
      new FontFace('NUnb', `url(${staticFile('arte/font/Unbounded.ttf')})`, {weight: '200 900'}).load(),
      new FontFace('NPlay', `url(${staticFile('roccia/font/PlayfairItalic.ttf')})`).load(),
      new FontFace('NMono', `url(${staticFile('tidiro/SpaceMono.ttf')})`).load(),
    ])
      .then((fs) => fs.forEach((f) => document.fonts.add(f)))
      .finally(() => continueRender(handle));
  }, [handle]);
};

// ── mattoncini (come in "Ti Dirò", scatti secchi) ──
const Fill: React.FC<{bg: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({bg, children, style}) => (
  <AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...style}}>{children}</AbsoluteFill>
);
const Slam: React.FC<{g: number; t0: number; children: React.ReactNode; size: number; color: string; style?: React.CSSProperties; outline?: boolean}> = ({
  g,
  t0,
  children,
  size,
  color,
  style,
  outline,
}) => {
  const t = g - t0 + 0.03;
  if (t < 0) return null;
  const k = Math.exp(-t * 30);
  return (
    <div
      style={{
        fontFamily: WIDE,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: `${-0.02 + k * 0.12}em`,
        color: outline ? 'transparent' : color,
        WebkitTextStroke: outline ? `${Math.max(2, size / 60)}px ${color}` : undefined,
        whiteSpace: 'nowrap',
        transform: `scale(${1 + 0.28 * k}) translateY(${k * size * 0.08}px)`,
        filter: t < 0.05 ? `blur(${(1 - t / 0.05) * 10}px)` : undefined,
        opacity: Math.min(1, t / 0.025),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
const Rise: React.FC<{g: number; t0: number; children: React.ReactNode; size: number; color: string; style?: React.CSSProperties}> = ({g, t0, children, size, color, style}) => {
  const p = expoOut(prog(g, t0 - 0.03, t0 + 0.2));
  if (p <= 0) return null;
  return (
    <div style={{overflow: 'hidden', padding: `0 ${size * 0.1}px ${size * 0.12}px`, ...style}}>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.08, color, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 110}%)`}}>{children}</div>
    </div>
  );
};
const Meta: React.FC<{children: React.ReactNode; color: string; size?: number; style?: React.CSSProperties}> = ({children, color, size = 22, style}) => (
  <div style={{fontFamily: MONO, fontSize: size, letterSpacing: '0.08em', textTransform: 'uppercase', color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const Row: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 34}) => <div style={{display: 'flex', gap, alignItems: 'baseline'}}>{children}</div>;

/** bicchiere a calice (contorno), come lapide del "cimitero" */
const Glass: React.FC<{x: number; y: number; s: number; rot: number; color: string; fill?: number}> = ({x, y, s, rot, color, fill = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-28,-90 L28,-90 L22,-40 C18,-18 6,-10 0,-10 C-6,-10 -18,-18 -22,-40 Z" fill={fill ? color : 'none'} fillOpacity={fill * 0.35} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    <path d="M0,-10 L0,30 M-22,30 L22,30" stroke={color} strokeWidth={4} strokeLinecap="round" />
  </g>
);

// ═════════ SCENE ═════════
type SP = {g: number};

/** 0. "Si stanno spegnendo le luci": tante finestre accese che si spengono una per una */
const S0: React.FC<SP> = ({g}) => {
  const tLuci = at('luci', 0);
  const cols = 16;
  const rows = 9;
  const off = (i: number) => tLuci + 0.05 + random(`off${i}`) * 1.2;
  return (
    <Fill bg={C.night}>
      {Array.from({length: cols * rows}, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const on = g < off(i);
        const flick = on && g > off(i) - 0.12 ? (Math.floor(g * 40) % 2 ? 0.4 : 1) : 1;
        const appear = expoOut(prog(g, random(`on${i}`) * 0.5, random(`on${i}`) * 0.5 + 0.15));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 40 + c * 116,
              top: 40 + r * 112,
              width: 96,
              height: 90,
              borderRadius: 4,
              background: on ? C.lamp : '#141A3A',
              opacity: (on ? 0.92 * flick : 0.6) * appear,
              boxShadow: on ? `0 0 30px rgba(255,198,92,0.45)` : undefined,
            }}
          />
        );
      })}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 80px', background: 'rgba(7,9,26,0.82)', borderRadius: 8}}>
          <Row>
            <Rise g={g} t0={at('si', 0)} size={110} color={C.paper}>
              si stanno
            </Rise>
          </Row>
          <Slam g={g} t0={at('spegnendo', 0)} size={190} color={C.lamp}>
            SPEGNENDO
          </Slam>
          <Row>
            <Rise g={g} t0={at('le', 0)} size={110} color={C.paper}>
              le
            </Rise>
            <Slam g={g} t0={tLuci} size={160} color={g > tLuci + 0.9 ? '#4A5280' : C.paper}>
              LUCI
            </Slam>
          </Row>
        </div>
      </AbsoluteFill>
    </Fill>
  );
};

/** 1. "Sarà un'altra di quelle notti": la luna sale, "NOTTI" scorre vuoto dietro */
const S1: React.FC<SP> = ({g}) => {
  const a = 3.0;
  const moon = expoOut(prog(g, a, a + 0.8));
  return (
    <Fill bg={`radial-gradient(90% 90% at 50% 30%, ${C.navy} 0%, ${C.night} 100%)`}>
      <AbsoluteFill style={{justifyContent: 'center', opacity: 0.2, transform: 'rotate(-6deg) scale(1.15)'}}>
        {Array.from({length: 7}, (_, r) => (
          <div
            key={r}
            style={{
              fontFamily: WIDE,
              fontWeight: 800,
              fontSize: 150,
              lineHeight: 1.05,
              whiteSpace: 'nowrap',
              color: 'transparent',
              WebkitTextStroke: `2px ${C.glass}`,
              transform: `translateX(${(((r % 2 ? 1 : -1) * (g - a) * 280) % 1200) - 600}px)`,
            }}
          >
            {'NOTTI · '.repeat(9)}
          </div>
        ))}
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 140 + (1 - moon) * 300,
          width: 220,
          height: 220,
          borderRadius: '50%',
          boxShadow: `-40px 10px 0 0 ${C.paper}`,
          transform: `rotate(-20deg) scale(${1 + beatPulse(g) * 0.04})`,
          opacity: moon,
        }}
      />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Row>
          <Rise g={g} t0={at('sarà', 1)} size={120} color={C.glass}>
            sarà
          </Rise>
          <Slam g={g} t0={at("un'altra", 1)} size={150} color={C.paper}>
            UN&apos;ALTRA
          </Slam>
        </Row>
        <Rise g={g} t0={at('di', 1)} size={110} color={C.glass}>
          di quelle
        </Rise>
        <Slam g={g} t0={at('notti', 1)} size={300} color={C.paper}>
          NOTTI
        </Slam>
      </div>
    </Fill>
  );
};

/** 2. "in cui non spererò che Dio mi aiuti": l'aureola si spezza e cade */
const S2: React.FC<SP> = ({g}) => {
  const tDio = at('dio', 2);
  const tAiuti = at('aiuti', 2);
  const halo = expoOut(prog(g, tDio - 0.05, tDio + 0.25));
  const segs = 10;
  return (
    <Fill bg={`radial-gradient(80% 80% at 50% 35%, ${C.violet} 0%, ${C.night} 100%)`}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: segs}, (_, i) => {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 0.85) / segs) * Math.PI * 2;
          const t = g - (tAiuti + 0.15 + random(`hs${i}`) * 0.2);
          const dy = t > 0 ? 1800 * t * t : 0;
          const dx = t > 0 ? (random(`hx${i}`) - 0.5) * 300 * t : 0;
          const rr = t > 0 ? (random(`hr${i}`) - 0.5) * 300 * t : 0;
          const cx = W / 2;
          const cy = 250;
          const rx = 260 * halo;
          const ry = 60 * halo;
          const p = (a: number) => `${cx + Math.cos(a) * rx},${cy + Math.sin(a) * ry}`;
          return (
            <path
              key={i}
              d={`M${p(a0)} A${rx},${ry} 0 0 1 ${p(a1)}`}
              stroke={C.lamp}
              strokeWidth={14}
              strokeLinecap="round"
              fill="none"
              opacity={halo * (1 - clamp(t * 1.5))}
              transform={`translate(${dx} ${dy}) rotate(${rr} ${cx} ${cy})`}
              style={{filter: 'drop-shadow(0 0 18px rgba(255,198,92,0.7))'}}
            />
          );
        })}
      </svg>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 140}}>
        <Rise g={g} t0={at('in', 2)} size={100} color={C.dawnPink}>
          in cui
        </Rise>
        <Row>
          <Slam g={g} t0={at('non', 2)} size={150} color={C.paper}>
            NON
          </Slam>
          <Slam g={g} t0={at('spererò', 2)} size={150} color={C.paper}>
            SPERERÒ
          </Slam>
        </Row>
        <Row gap={28}>
          <Rise g={g} t0={at('che', 2)} size={130} color={C.lamp}>
            che Dio
          </Rise>
          <Rise g={g} t0={at('mi', 2)} size={130} color={C.paper}>
            mi aiuti.
          </Rise>
        </Row>
      </div>
    </Fill>
  );
};

/** 3 / 7. "La mia stanza è un cimitero di bicchieri all'alba": file di bicchieri come lapidi, poi l'alba */
const Cemetery: React.FC<SP & {line: number; finale?: boolean}> = ({g, line, finale}) => {
  const tCim = at('cimitero', line);
  const tBic = at('bicchieri', line);
  const tAlba = at("all'alba", line);
  const dawn = expoOut(prog(g, tAlba - 0.05, tAlba + 0.5));
  const night = finale ? C.navy : C.night;
  const rows = 3;
  const per = 9;
  return (
    <Fill bg={night}>
      {/* l'alba che sale dal basso */}
      <AbsoluteFill style={{background: `linear-gradient(0deg, ${C.dawnAmber} 0%, ${C.dawnPink} 45%, #C98BB8 100%)`, opacity: dawn}} />
      {finale && (
        <div
          style={{
            position: 'absolute',
            left: W / 2 - 170,
            top: H - 120 - dawn * 260,
            width: 340,
            height: 340,
            borderRadius: '50%',
            background: `radial-gradient(circle, #FFE3B0 0%, ${C.dawnAmber} 55%, transparent 72%)`,
            opacity: dawn,
          }}
        />
      )}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: rows * per}, (_, i) => {
          const r = Math.floor(i / per);
          const c = i % per;
          const t0 = tBic - 0.05 + (r * per + c) * 0.025;
          const p = expoOut(prog(g, t0, t0 + 0.2));
          if (p <= 0) return null;
          const fallen = random(`gf${i}`) < 0.25;
          const x = 170 + c * 200 + (r % 2) * 100;
          const y = 720 + r * 120;
          const s = (0.8 + r * 0.25) * p;
          return <Glass key={i} x={x} y={y} s={s} rot={fallen ? (random(`gr${i}`) > 0.5 ? 80 : -80) : (random(`gt${i}`) - 0.5) * 14} color={dawn > 0.5 ? '#3A2350' : C.glass} fill={dawn} />;
        })}
      </svg>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 360}}>
        <Row gap={26}>
          <Rise g={g} t0={at('la', line)} size={96} color={dawn > 0.5 ? '#2B1D5C' : C.glass}>
            la mia
          </Rise>
          <Slam g={g} t0={at('stanza', line)} size={120} color={dawn > 0.5 ? '#2B1D5C' : C.paper}>
            STANZA
          </Slam>
          <Rise g={g} t0={at('è', line)} size={96} color={dawn > 0.5 ? '#2B1D5C' : C.glass}>
            è un
          </Rise>
        </Row>
        <Slam g={g} t0={tCim} size={210} color={dawn > 0.5 ? C.night : C.paper}>
          CIMITERO
        </Slam>
        <Row gap={26}>
          <Rise g={g} t0={at('di', line)} size={110} color={dawn > 0.5 ? '#2B1D5C' : C.glass}>
            di bicchieri
          </Rise>
          <Slam g={g} t0={tAlba} size={120} color={C.red} style={{color: dawn > 0.5 ? '#C42A4A' : C.dawnPink}}>
            ALL&apos;ALBA
          </Slam>
        </Row>
      </div>
    </Fill>
  );
};

/** 4. "Le sirene dei cops colorano l'aria": rosso e blu che si alternano sul beat, un fascio che gira */
const S4: React.FC<SP> = ({g}) => {
  const n = lastBeat(g);
  const red = n % 2 === 0;
  const bp = beatPulse(g, 14);
  const ang = g * 360 * 1.3;
  const tCol = at('colorano', 4);
  return (
    <Fill bg={red ? `radial-gradient(80% 80% at 50% 50%, ${C.red} 0%, #7A0A1E 100%)` : `radial-gradient(80% 80% at 50% 50%, ${C.blue} 0%, #0A1F6A 100%)`}>
      <AbsoluteFill
        style={{
          background: `conic-gradient(from ${ang}deg at 50% 120%, rgba(255,255,255,${0.35 + bp * 0.3}) 0deg, transparent 18deg, transparent 180deg, rgba(255,255,255,${0.25 + bp * 0.3}) 198deg, transparent 216deg)`,
          mixBlendMode: 'overlay',
        }}
      />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Row gap={26}>
          <Rise g={g} t0={at('le', 4)} size={110} color={C.paper}>
            le
          </Rise>
          <Slam g={g} t0={at('sirene', 4)} size={230} color={C.paper}>
            SIRENE
          </Slam>
        </Row>
        <Rise g={g} t0={at('dei', 4)} size={120} color={C.paper}>
          dei cops
        </Rise>
        <Row gap={26}>
          {g >= tCol - 0.03 && (
            <div style={{display: 'flex', fontFamily: WIDE, fontWeight: 800, fontSize: 170, lineHeight: 1, transform: `scale(${1 + Math.exp(-(g - tCol) * 30) * 0.25})`}}>
              {'COLORANO'.split('').map((ch, i) => (
                <span key={i} style={{color: (i + n) % 2 ? C.paper : red ? '#2B0010' : '#00103A'}}>
                  {ch}
                </span>
              ))}
            </div>
          )}
          <Rise g={g} t0={at("l'aria", 4)} size={120} color={C.paper}>
            l&apos;aria.
          </Rise>
        </Row>
      </div>
    </Fill>
  );
};

/** 5. "La strada di casa": strada in prospettiva, la casetta in fondo che si allontana */
const S5: React.FC<SP> = ({g}) => {
  const a = 15.6;
  const t = g - a;
  const tCasa = at('casa', 5);
  const vx = W / 2;
  const vy = 430;
  const far = expoOut(prog(g, tCasa, tCasa + 0.9));
  return (
    <Fill bg={`linear-gradient(180deg, ${C.night} 0%, ${C.navy} 40%, #0B0F26 40%, #05060F 100%)`}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={`M${vx - 40},${vy} L${vx - 900},${H} L${vx + 900},${H} L${vx + 40},${vy} Z`} fill="#10142E" />
        {/* linea di mezzeria che corre verso di noi */}
        {Array.from({length: 12}, (_, i) => {
          const z = (((i / 12 + t * 0.9) % 1) + 1) % 1;
          const zz = z * z;
          const y1 = vy + (H - vy) * zz;
          const y2 = vy + (H - vy) * Math.min(1, (z + 0.04) ** 2);
          const w1 = 4 + 30 * zz;
          return <path key={i} d={`M${vx - w1},${y1} L${vx + w1},${y1} L${vx + w1 * 1.2},${y2} L${vx - w1 * 1.2},${y2} Z`} fill={C.lamp} opacity={0.9} />;
        })}
        {/* lampioni ai lati */}
        {Array.from({length: 6}, (_, i) => {
          const z = (((i / 6 + t * 0.6) % 1) + 1) % 1;
          const zz = z * z;
          const y = vy + (H - vy) * zz;
          return [-1, 1].map((side) => {
            const x = vx + side * (60 + 1100 * zz);
            const hgt = 40 + 520 * zz;
            return (
              <g key={`${i}${side}`}>
                <line x1={x} y1={y} x2={x} y2={y - hgt} stroke="#3A4070" strokeWidth={2 + 8 * zz} />
                <circle cx={x} cy={y - hgt} r={4 + 22 * zz} fill={C.lamp} style={{filter: 'blur(2px)'}} />
              </g>
            );
          });
        })}
        {/* la casa in fondo che si allontana */}
        <g transform={`translate(${vx} ${vy - 10}) scale(${(1 - far * 0.85) * expoOut(prog(g, tCasa - 0.05, tCasa + 0.15))})`}>
          <path d="M-60,0 L-60,-70 L0,-120 L60,-70 L60,0 Z" fill="none" stroke={C.paper} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-16} y={-42} width={32} height={42} fill={C.lamp} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Row gap={26}>
          <Rise g={g} t0={at('la', 5)} size={110} color={C.glass}>
            la
          </Rise>
          <Slam g={g} t0={at('strada', 5)} size={200} color={C.paper}>
            STRADA
          </Slam>
        </Row>
        <Row gap={26}>
          <Rise g={g} t0={at('di', 5)} size={110} color={C.glass}>
            di
          </Rise>
          <Slam g={g} t0={tCasa} size={150} color={C.lamp}>
            CASA
          </Slam>
        </Row>
      </div>
    </Fill>
  );
};

/** 6. "l'ho persa da anni, dormirò da un fra'": il percorso si spezza, gli anni scorrono, il divano */
const S6: React.FC<SP> = ({g}) => {
  const tPersa = at('persa', 6);
  const tAnni = at('anni', 6);
  const tDorm = at('dormirò', 6);
  const years = Math.min(9, Math.floor(prog(g, tAnni - 0.05, tAnni + 0.3) * 9));
  const second = g >= tDorm - 0.03;
  const glitch = g >= tPersa - 0.03 && g < tPersa + 0.3;
  return (
    <Fill bg={second ? `radial-gradient(80% 80% at 50% 50%, ${C.violet} 0%, ${C.night} 100%)` : C.night}>
      {!second && (
        <>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <path d="M260,820 C520,700 700,900 900,760 S1260,620 1660,700" fill="none" stroke={C.glass} strokeWidth={6} strokeDasharray="18 16" pathLength={1} opacity={0.8} />
            {g >= tPersa && <circle cx={900} cy={760} r={30 + Math.exp(-(g - tPersa) * 8) * 40} fill="none" stroke={C.red} strokeWidth={6} />}
            {g >= tPersa && <path d="M870,730 L930,790 M930,730 L870,790" stroke={C.red} strokeWidth={8} strokeLinecap="round" />}
          </svg>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 200}}>
            <Row gap={26}>
              <Rise g={g} t0={at("l'ho", 6)} size={110} color={C.glass}>
                l&apos;ho
              </Rise>
              <div style={{position: 'relative'}}>
                {glitch &&
                  [C.red, C.blue].map((col, k) => (
                    <div key={k} style={{position: 'absolute', inset: 0, transform: `translate(${(k ? 1 : -1) * 12}px, 0)`, mixBlendMode: 'screen', opacity: 0.8}}>
                      <Slam g={g} t0={tPersa} size={230} color={col}>
                        PERSA
                      </Slam>
                    </div>
                  ))}
                <Slam g={g} t0={tPersa} size={230} color={C.paper}>
                  PERSA
                </Slam>
              </div>
            </Row>
            <Row gap={26}>
              <Rise g={g} t0={at('da', 6)} size={110} color={C.glass}>
                da
              </Rise>
              <Slam g={g} t0={tAnni} size={150} color={C.lamp}>
                ANNI
              </Slam>
              {g >= tAnni && <Meta color={C.lamp} size={60}>×{years}</Meta>}
            </Row>
          </div>
        </>
      )}
      {second && (
        <>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {/* il divano dell'amico */}
            <g transform={`translate(${W / 2} 860) scale(${expoOut(prog(g, at('da', 6, 1), at('da', 6, 1) + 0.2))})`} stroke={C.paper} strokeWidth={6} fill="none" strokeLinejoin="round">
              <path d="M-260,0 L-260,-80 L260,-80 L260,0 Z" />
              <path d="M-230,-80 L-230,-160 L230,-160 L230,-80" />
              <path d="M-300,-110 L-260,-110 L-260,10 L-300,10 Z M300,-110 L260,-110 L260,10 L300,10 Z" />
            </g>
            {/* zzz */}
            {[0, 1, 2].map((i) => {
              const t = g - tDorm - i * 0.25;
              if (t < 0) return null;
              return (
                <text key={i} x={W / 2 + 480 + i * 60 + t * 40} y={640 - i * 70 - t * 60} fontFamily={WIDE} fontWeight={800} fontSize={60 + i * 20} fill={C.glass} opacity={1 - clamp((t - 1) * 2)}>
                  z
                </text>
              );
            })}
          </svg>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 280}}>
            <Slam g={g} t0={tDorm} size={220} color={C.paper}>
              DORMIRÒ
            </Slam>
            <Row gap={26}>
              <Rise g={g} t0={at('da', 6, 1)} size={130} color={C.dawnPink}>
                da un
              </Rise>
              <Slam g={g} t0={at("fra'", 6)} size={150} color={C.lamp}>
                FRA&apos;
              </Slam>
            </Row>
          </div>
        </>
      )}
    </Fill>
  );
};

const S3: React.FC<SP> = ({g}) => <Cemetery g={g} line={3} />;
const S7: React.FC<SP> = ({g}) => <Cemetery g={g} line={7} finale />;

const SCENES: [number, number, React.FC<SP>][] = [
  [0, 3.0, S0],
  [3.0, 6.05, S1],
  [6.05, 9.05, S2],
  [9.05, 12.45, S3],
  [12.45, 15.65, S4],
  [15.65, 18.6, S5],
  [18.6, 21.5, S6],
  [21.5, DURATION + 1, S7],
];

/** cornice: etichette agli angoli e barra di avanzamento (come in "Ti Dirò") */
const Hud: React.FC<{g: number}> = ({g}) => {
  const col = 'rgba(243,236,226,0.6)';
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Meta color={col} size={18} style={{position: 'absolute', left: 60, top: 44}}>
        si spengono le luci
      </Meta>
      <Meta color={col} size={18} style={{position: 'absolute', right: 60, top: 44}}>
        notte · alba
      </Meta>
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 50, height: 1, background: col, opacity: 0.4}} />
      <div style={{position: 'absolute', left: 60, bottom: 50, height: 2, width: (W - 120) * clamp(g / DURATION), background: C.lamp}} />
    </AbsoluteFill>
  );
};

export const Notte: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const g = frame / FPS;
  const si = Math.max(0, SCENES.findIndex(([a, b]) => g >= a && g < b));
  const [a, , Sc] = SCENES[si];
  const enter = 1 - expoOut(prog(g, a, a + 0.14));
  const punch = 1 + beatPulse(g, 12) * 0.007 + enter * 0.05;
  const f2 = Math.floor(frame / 2);
  const fade = Math.max(easeIn(prog(g, DURATION - 0.5, DURATION)), 0);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <Sc g={g} />
      </AbsoluteFill>
      <Hud g={g} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('simba/grain.png')})`,
          backgroundPosition: `${Math.floor(random(`g${f2}`) * 512)}px ${Math.floor(random(`h${f2}`) * 512)}px`,
          mixBlendMode: 'overlay',
          opacity: 0.12,
        }}
      />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('notte/audio.m4a')} />
    </AbsoluteFill>
  );
};
