import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, random, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

/**
 * "Non ho un piano, ho una visione" — motion graphic in stile quaderno di laboratorio di notte:
 * carta millimetrata blu notte, disegni tecnici azzurri che si tracciano a tempo, rosso segnale
 * per i "no" e i problemi. Ogni parola cantata compare grande nell'istante in cui viene detta;
 * sopra, la frase si compone in monospazio. Ogni frase ha la sua figura: pianta barrata, occhio,
 * sonar dell'immersione, orologio dell'insonnia, firma e timbro, molecola della dopamina,
 * orologi delle "ore", parole che si sciolgono, spia del problema, tracklist "in tuo nome".
 */

export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const DURATION = data.duration;
export const VISIONE_FRAMES = Math.round(DURATION * FPS);
type Word = {text: string; line: number; start: number};
const WORDS = data.words as Word[];
const BEATS = data.beats as number[];

const C = {
  bg: '#070A12',
  cyan: '#7FD6FF',
  chalk: '#EAF2F5',
  red: '#FF4B3E',
  dim: '#35506B',
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const prog = (g: number, a: number, b: number) => clamp((g - a) / (b - a));
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const beatPulse = (t: number, k = 9) => {
  let last = -10;
  for (const b of BEATS) {
    if (b <= t + 0.01) last = b;
    else break;
  }
  return Math.exp(-(t - last) * k);
};
const lineWords = (l: number) => WORDS.filter((w) => w.line === l);
const at = (text: string, line: number, n = 0) => lineWords(line).filter((w) => w.text.toLowerCase() === text.toLowerCase())[n].start;
const curWord = (g: number) => WORDS.filter((w) => w.start - 0.02 <= g).pop();

const SERIF = '"VSerif", serif';
const ITAL = '"VItal", serif';
const MONO = '"VMono", monospace';
const useFonts = () => {
  const [handle] = useState(() => delayRender('font Visione'));
  useEffect(() => {
    Promise.all([
      new FontFace('VSerif', `url(${staticFile('visione/InstrumentSerif.ttf')})`).load(),
      new FontFace('VItal', `url(${staticFile('visione/InstrumentSerifItalic.ttf')})`).load(),
      new FontFace('VMono', `url(${staticFile('visione/JetBrainsMono.ttf')})`).load(),
    ])
      .then((fs) => fs.forEach((f) => document.fonts.add(f)))
      .finally(() => continueRender(handle));
  }, [handle]);
};

// ── mattoncini ──
/** tratto che si disegna (svg path normalizzato) */
const Draw: React.FC<{d: string; g: number; t0: number; dur?: number; color?: string; w?: number; fill?: string; dash?: boolean}> = ({
  d,
  g,
  t0,
  dur = 0.25,
  color = C.cyan,
  w = 3,
  fill = 'none',
  dash,
}) => {
  const p = expoOut(prog(g, t0, t0 + dur));
  if (p <= 0) return null;
  return (
    <path
      d={d}
      fill={fill}
      fillOpacity={fill === 'none' ? 0 : p}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={dash ? '0.012 0.012' : 1}
      strokeDashoffset={dash ? 0 : 1 - p}
      opacity={dash ? p : 1}
    />
  );
};
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);
const circ = (cx: number, cy: number, r: number) => `M${cx + r},${cy} A${r},${r} 0 1 1 ${cx - r},${cy} A${r},${r} 0 1 1 ${cx + r},${cy}`;

/** etichetta tecnica con filo di richiamo */
const Label: React.FC<{g: number; t0: number; x: number; y: number; text: string; color?: string; lx?: number; ly?: number}> = ({g, t0, x, y, text, color = C.cyan, lx, ly}) => {
  const p = expoOut(prog(g, t0, t0 + 0.2));
  if (p <= 0) return null;
  const n = Math.round(text.length * p);
  return (
    <>
      {lx !== undefined && ly !== undefined && (
        <Svg>
          <line x1={lx} y1={ly} x2={lx + (x - lx) * p} y2={ly + (y + 12 - ly) * p} stroke={color} strokeWidth={1.5} />
          <circle cx={lx} cy={ly} r={5} fill={color} />
        </Svg>
      )}
      <div style={{position: 'absolute', left: x, top: y, fontFamily: MONO, fontSize: 22, letterSpacing: '0.08em', color, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>
        {text.slice(0, n)}
        {n < text.length && <span style={{opacity: 0.5}}>▌</span>}
      </div>
    </>
  );
};

/**
 * la parola cantata in questo istante, grande al centro: scatta dentro, e cambia esattamente
 * quando cambia la parola. `override` permette a una scena di mettere la sua resa.
 */
const BigWord: React.FC<{g: number; y?: number; color?: (w: Word) => string; italic?: (w: Word) => boolean; hide?: (w: Word) => boolean}> = ({
  g,
  y = 0,
  color,
  italic,
  hide,
}) => {
  const w = curWord(g);
  if (!w || (hide && hide(w))) return null;
  const t = g - (w.start - 0.02);
  const k = Math.exp(-t * 30);
  const txt = w.text.replace(/[.,]/g, '');
  const it = italic ? italic(w) : txt.length > 6;
  const size = Math.min(330, 1500 / Math.max(3, txt.length * 0.52));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${y}px)`}}>
      <div
        style={{
          fontFamily: it ? ITAL : SERIF,
          fontSize: size,
          lineHeight: 1,
          color: color ? color(w) : C.chalk,
          transform: `scale(${1 + 0.18 * k}) translateY(${k * 30}px)`,
          filter: t < 0.05 ? `blur(${(1 - t / 0.05) * 8}px)` : undefined,
          opacity: Math.min(1, t / 0.025),
          textShadow: `0 0 40px rgba(127,214,255,${0.15 + k * 0.4})`,
          whiteSpace: 'nowrap',
        }}
      >
        {txt}
      </div>
    </AbsoluteFill>
  );
};

/** la frase che si compone in alto, la parola attuale accesa */
const Phrase: React.FC<{g: number; line: number}> = ({g, line}) => {
  const ws = lineWords(line);
  const cur = curWord(g);
  return (
    <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18, fontFamily: MONO, fontSize: 30, letterSpacing: '0.04em'}}>
      {ws.map((w, i) => {
        const on = g >= w.start - 0.02;
        return (
          <span key={i} style={{color: w === cur ? C.cyan : on ? 'rgba(234,242,245,0.75)' : 'rgba(234,242,245,0.12)', transform: w === cur ? `translateY(${-Math.exp(-(g - w.start) * 20) * 10}px)` : undefined, display: 'inline-block'}}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const Fig: React.FC<{n: number; title: string; color?: string}> = ({n, title, color = C.dim}) => (
  <div style={{position: 'absolute', left: 90, bottom: 80, fontFamily: MONO, fontSize: 20, letterSpacing: '0.12em', color, textTransform: 'uppercase'}}>
    fig. {String(n).padStart(2, '0')} — {title}
  </div>
);

// ═════════ SCENE ═════════
type SP = {g: number};

/** A. "No, no, non ho un piano, ho una visione": pianta barrata, poi l'occhio */
const SA: React.FC<SP> = ({g}) => {
  const tPiano = at('piano', 0);
  const tVis = at('ho', 0, 1);
  const cx = W / 2;
  const cy = H / 2 + 20;
  const eye = g >= tVis - 0.02;
  return (
    <>
      <Svg>
        {/* due mirini rossi sui "no" */}
        {[0, 1].map((i) => {
          const t0 = at('no', 0, i);
          const x = i ? 1450 : 470;
          return (
            <g key={i} opacity={1 - prog(g, tVis, tVis + 0.2)}>
              <Draw g={g} t0={t0} d={circ(x, 330, 70)} color={C.red} />
              <Draw g={g} t0={t0 + 0.04} d={`M${x - 100},330 L${x + 100},330 M${x},230 L${x},430`} color={C.red} w={2} />
            </g>
          );
        })}
        {/* la pianta, poi barrata */}
        {!eye && (
          <g>
            <Draw g={g} t0={at('non', 0)} d={`M560,300 L1360,300 L1360,800 L560,800 Z`} w={3} />
            <Draw g={g} t0={at('ho', 0)} d={`M560,520 L900,520 M900,300 L900,800 M900,620 L1360,620 M1120,620 L1120,800`} w={2} />
            <Draw g={g} t0={at('un', 0)} d={`M640,800 A90,90 0 0 1 730,710`} w={2} dash />
            <Draw g={g} t0={tPiano + 0.12} d={`M520,260 L1400,840 M1400,260 L520,840`} color={C.red} w={8} dur={0.18} />
          </g>
        )}
        {/* l'occhio: la visione */}
        {eye && (
          <g>
            <Draw g={g} t0={tVis} d={`M${cx - 520},${cy} Q${cx},${cy - 380} ${cx + 520},${cy} Q${cx},${cy + 380} ${cx - 520},${cy}`} w={4} dur={0.3} />
            <Draw g={g} t0={tVis + 0.1} d={circ(cx, cy, 170)} w={3} />
            <Draw g={g} t0={at('visione', 0)} d={circ(cx, cy, 70)} color={C.cyan} fill="rgba(127,214,255,0.15)" w={3} />
            {Array.from({length: 24}, (_, i) => {
              const a = (i / 24) * Math.PI * 2 + g * 0.4;
              return <Draw key={i} g={g} t0={tVis + 0.15 + i * 0.008} d={`M${cx + Math.cos(a) * 80},${cy + Math.sin(a) * 80} L${cx + Math.cos(a) * 165},${cy + Math.sin(a) * 165}`} w={1.5} dur={0.15} />;
            })}
          </g>
        )}
      </Svg>
      {!eye && <Label g={g} t0={tPiano + 0.15} x={1420} y={860} text="piano: annullato" color={C.red} lx={1360} ly={800} />}
      <Label g={g} t0={at('visione', 0) + 0.1} x={1340} y={260} text="visione — campo 180°" lx={cx + 170} ly={cy - 40} />
      <BigWord g={g} y={eye ? 0 : 0} color={(w) => (w.text.toLowerCase() === 'no' ? C.red : C.chalk)} />
      <Fig n={1} title={eye ? 'visione' : 'piano'} />
    </>
  );
};

/** B. "Tu ci hai fatto un'immersione": sonar, bolle, profondità che scende */
const SB: React.FC<SP> = ({g}) => {
  const a = 2.15;
  const t = g - a;
  const tIm = at("un'immersione", 1);
  const depth = Math.round(expoOut(prog(g, tIm, tIm + 0.7)) * 40 + t * 3);
  return (
    <>
      <Svg>
        {[0, 1, 2, 3].map((i) => {
          const r = ((t * 420 + i * 220) % 880) + 20;
          return <circle key={i} cx={W / 2} cy={H / 2 + 40} r={r} fill="none" stroke={C.cyan} strokeWidth={2} opacity={(1 - r / 900) * 0.8} />;
        })}
        {/* scala della profondità */}
        {Array.from({length: 30}, (_, i) => {
          const y = ((i * 60 - t * 380 - (tIm < g ? (g - tIm) * 500 : 0)) % 1800 + 1800) % 1800 - 300;
          return (
            <g key={i}>
              <line x1={1700} y1={y} x2={i % 5 ? 1730 : 1760} y2={y} stroke={C.cyan} strokeWidth={2} opacity={0.7} />
            </g>
          );
        })}
        <line x1={1700} y1={0} x2={1700} y2={H} stroke={C.cyan} strokeWidth={1} opacity={0.5} />
        {Array.from({length: 26}, (_, i) => {
          const x = 300 + random(`bx${i}`) * 1300;
          const sp = 160 + random(`bs${i}`) * 260;
          const y = H + 50 - ((t * sp + random(`by${i}`) * H) % (H + 100));
          const r = 4 + random(`br${i}`) * 12;
          return <circle key={i} cx={x + Math.sin(t * 3 + i) * 10} cy={y} r={r} fill="none" stroke={C.cyan} strokeWidth={1.5} opacity={0.6} />;
        })}
      </Svg>
      <Label g={g} t0={a + 0.1} x={1500} y={H / 2 + 40} text={`−${depth} m`} />
      <BigWord g={g} />
      <Fig n={2} title="immersione" />
    </>
  );
};

/** C. "Senza te ora ho l'impressione che non dormirò": orologio dell'insonnia */
const SC: React.FC<SP> = ({g}) => {
  const a = 3.65;
  const t = g - a;
  const cx = W / 2;
  const cy = H / 2 + 30;
  const R = 380;
  const tNon = at('dormirò', 2);
  const spin = t * 1.2 + (g > tNon ? (g - tNon) * 6 : 0);
  const mins = 47 + Math.floor(t * 9);
  return (
    <>
      <Svg>
        <Draw g={g} t0={a} d={circ(cx, cy, R)} w={3} dur={0.4} />
        {Array.from({length: 60}, (_, i) => {
          const an = (i / 60) * Math.PI * 2;
          const l = i % 5 ? 14 : 34;
          return <Draw key={i} g={g} t0={a + 0.05 + i * 0.004} d={`M${cx + Math.cos(an) * (R - l)},${cy + Math.sin(an) * (R - l)} L${cx + Math.cos(an) * R},${cy + Math.sin(an) * R}`} w={i % 5 ? 1.5 : 3} dur={0.1} />;
        })}
        <line x1={cx} y1={cy} x2={cx + Math.sin(spin) * R * 0.85} y2={cy - Math.cos(spin) * R * 0.85} stroke={C.red} strokeWidth={3} opacity={0.9} />
        <line x1={cx} y1={cy} x2={cx + Math.sin(spin / 12) * R * 0.55} y2={cy - Math.cos(spin / 12) * R * 0.55} stroke={C.cyan} strokeWidth={6} opacity={0.6} />
        <circle cx={cx} cy={cy} r={8} fill={C.red} />
        {/* la luna: falce */}
        <Draw g={g} t0={at('senza', 2)} d={`M330,250 A90,90 0 1 0 420,380 A70,70 0 1 1 330,250`} color={C.chalk} w={2} fill="rgba(234,242,245,0.08)" />
      </Svg>
      <div style={{position: 'absolute', right: 120, bottom: 150, fontFamily: MONO, fontSize: 64, color: C.red, opacity: Math.floor(g * 2) % 2 ? 1 : 0.55}}>03:{String(mins % 60).padStart(2, '0')}</div>
      <Label g={g} t0={at("l'impressione", 2)} x={1420} y={250} text="sonno: assente" color={C.red} lx={cx + 260} ly={cy - 270} />
      <BigWord g={g} color={(w) => (w.text.toLowerCase() === 'te' ? C.cyan : C.chalk)} />
      <Fig n={3} title="insonnia" />
    </>
  );
};

/** D. "No, no, di un'artista non ti fidi, al massimo ti ci abbandoni": firma, timbro, caduta */
const SD: React.FC<SP> = ({g}) => {
  const tArt = at("un'artista", 3);
  const tFidi = at('fidi', 3);
  const tAbb = at('abbandoni', 3);
  // firma a mano libera
  const sig = 'M520,820 C560,700 600,880 650,780 S720,700 760,800 S860,860 900,760 S980,720 1010,800 S1100,850 1160,780 S1260,740 1300,800 L1420,790';
  const fall = (i: number) => {
    const t = g - (tAbb + 0.35 + i * 0.05);
    return t > 0 ? 0.5 * 2600 * t * t : 0;
  };
  const cur = curWord(g);
  const isAbb = cur && cur.text === 'abbandoni';
  return (
    <>
      <Svg>
        {[0, 1].map((i) => {
          const t0 = at('no', 3, i);
          const x = i ? 1450 : 470;
          return (
            <g key={i} opacity={1 - prog(g, tArt, tArt + 0.2)}>
              <Draw g={g} t0={t0} d={circ(x, 330, 70)} color={C.red} />
              <Draw g={g} t0={t0 + 0.04} d={`M${x - 100},330 L${x + 100},330 M${x},230 L${x},430`} color={C.red} w={2} />
            </g>
          );
        })}
        <Draw g={g} t0={tArt} d={sig} color={C.chalk} w={4} dur={0.5} />
        <Draw g={g} t0={tArt + 0.1} d="M500,860 L1440,860" color={C.dim} w={2} dash />
      </Svg>
      <Label g={g} t0={tArt + 0.2} x={520} y={890} text="firma dell'artista" color={C.dim} />
      {/* timbro */}
      {g >= tFidi - 0.02 && (
        <div
          style={{
            position: 'absolute',
            right: 170,
            top: 190,
            transform: `rotate(-12deg) scale(${1 + Math.exp(-(g - tFidi) * 20) * 0.6})`,
            border: `6px solid ${C.red}`,
            padding: '10px 26px',
            fontFamily: MONO,
            fontSize: 44,
            color: C.red,
            letterSpacing: '0.1em',
            opacity: Math.min(1, (g - tFidi + 0.02) / 0.04) * 0.9,
          }}
        >
          NON AFFIDABILE
        </div>
      )}
      {isAbb ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', fontFamily: ITAL, fontSize: 280, color: C.chalk}}>
            {'abbandoni'.split('').map((ch, i) => (
              <span key={i} style={{display: 'inline-block', transform: `translateY(${fall(i)}px) rotate(${fall(i) * 0.05 * (i % 2 ? 1 : -1)}deg)`}}>
                {ch}
              </span>
            ))}
          </div>
        </AbsoluteFill>
      ) : (
        <BigWord g={g} color={(w) => (w.text.toLowerCase() === 'no' || w.text === 'fidi' ? C.red : C.chalk)} />
      )}
      <Fig n={4} title="fiducia" />
    </>
  );
};

/** E. "E tu sei una donna di scienza anche con le emozioni": la molecola della dopamina */
const SE: React.FC<SP> = ({g}) => {
  const cx = 960;
  const cy = 660;
  const r = 120;
  const hex = Array.from({length: 6}, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return [cx - 200 + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const hexD = hex.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ') + ' Z';
  const tDon = at('donna', 4);
  const tSci = at('scienza', 4);
  const tEm = at('emozioni', 4);
  const chain = `M${hex[0][0]},${hex[0][1]} L${hex[0][0] + 110},${hex[0][1] - 60} L${hex[0][0] + 220},${hex[0][1]} L${hex[0][0] + 330},${hex[0][1] - 60}`;
  const rot = (g - 9.8) * 0.15;
  const atoms: [number, number, string, number][] = [
    [hex[3][0] - 90, hex[3][1] - 40, 'OH', tSci],
    [hex[4][0] - 70, hex[4][1] - 80, 'OH', tSci + 0.1],
    [hex[0][0] + 360, hex[0][1] - 80, 'NH₂', tEm],
  ];
  return (
    <>
      <Svg style={{transform: `rotate(${rot}rad)`, transformOrigin: `${cx}px ${cy}px`}}>
        <Draw g={g} t0={tDon} d={hexD} w={4} dur={0.35} />
        <Draw g={g} t0={tDon + 0.15} d={(() => {
          const s = hex.map((p) => [cx - 200 + (p[0] - (cx - 200)) * 0.72, cy + (p[1] - cy) * 0.72]);
          return `M${s[0][0]},${s[0][1]} L${s[1][0]},${s[1][1]} M${s[2][0]},${s[2][1]} L${s[3][0]},${s[3][1]} M${s[4][0]},${s[4][1]} L${s[5][0]},${s[5][1]}`;
        })()} w={3} />
        <Draw g={g} t0={tSci} d={`M${hex[3][0]},${hex[3][1]} L${hex[3][0] - 60},${hex[3][1] - 30} M${hex[4][0]},${hex[4][1]} L${hex[4][0] - 40},${hex[4][1] - 60}`} w={3} />
        <Draw g={g} t0={at('anche', 4)} d={chain} w={4} dur={0.3} />
        <Draw g={g} t0={tEm} d={`M${hex[0][0] + 330},${hex[0][1] - 60} L${hex[0][0] + 360},${hex[0][1] - 80}`} color={C.red} w={4} />
        {atoms.map(([x, y, l, t0], i) =>
          g >= t0 ? (
            <g key={i}>
              <circle cx={x} cy={y} r={34 * expoOut(prog(g, t0, t0 + 0.15))} fill={l === 'NH₂' ? C.red : 'none'} stroke={l === 'NH₂' ? C.red : C.cyan} strokeWidth={3} />
              <text x={x} y={y + 10} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={l === 'NH₂' ? C.bg : C.cyan}>
                {l}
              </text>
            </g>
          ) : null,
        )}
      </Svg>
      <Label g={g} t0={tEm + 0.05} x={1380} y={830} text="C₈H₁₁NO₂ — dopamina" color={C.red} />
      <BigWord g={g} y={-200} color={(w) => (w.text === 'emozioni' ? C.red : C.chalk)} />
      <Fig n={5} title="scienza / emozioni" />
    </>
  );
};

/** F. "E parliamo ore, ore, ore": un orologio in più a ogni "ore" */
const SF: React.FC<SP> = ({g}) => {
  const ts = [0, 1, 2].map((i) => at('ore', 5, i));
  const n = ts.filter((t) => g >= t - 0.02).length;
  return (
    <>
      <Svg>
        {ts.map((t0, i) => {
          if (g < t0 - 0.02) return null;
          const cx = 480 + i * 480;
          const cy = 700;
          const sp = (g - t0) * (5 + i * 3);
          return (
            <g key={i}>
              <Draw g={g} t0={t0} d={circ(cx, cy, 150)} w={3} dur={0.2} />
              {Array.from({length: 12}, (_, k) => {
                const a = (k / 12) * Math.PI * 2;
                return <line key={k} x1={cx + Math.cos(a) * 130} y1={cy + Math.sin(a) * 130} x2={cx + Math.cos(a) * 150} y2={cy + Math.sin(a) * 150} stroke={C.cyan} strokeWidth={2} />;
              })}
              <line x1={cx} y1={cy} x2={cx + Math.sin(sp) * 120} y2={cy - Math.cos(sp) * 120} stroke={C.red} strokeWidth={4} />
              <line x1={cx} y1={cy} x2={cx + Math.sin(sp / 12) * 80} y2={cy - Math.cos(sp / 12) * 80} stroke={C.chalk} strokeWidth={6} />
            </g>
          );
        })}
      </Svg>
      <div style={{position: 'absolute', left: 90, top: 210, fontFamily: MONO, fontSize: 40, color: C.red}}>ore ×{n}</div>
      <BigWord g={g} y={-200} />
      <Fig n={6} title="tempo" />
    </>
  );
};

/** G. "Parole che non servono, che perdono sapore": le lettere si sciolgono in punti */
const SG: React.FC<SP> = ({g}) => {
  const tPer = at('perdono', 6);
  const tSap = at('sapore', 6);
  const cur = curWord(g);
  const melt = cur && (cur.text === 'perdono' || cur.text === 'sapore');
  const word = cur ? cur.text.replace(/[.,]/g, '') : '';
  const t = cur ? g - cur.start : 0;
  return (
    <>
      <Svg>
        {/* onda che si appiattisce: le parole perdono forza */}
        {(() => {
          const amp = 120 * (1 - prog(g, tPer, tSap + 0.6));
          const d = Array.from({length: 121}, (_, i) => {
            const x = 100 + i * 14.3;
            return `${i ? 'L' : 'M'}${x},${820 + Math.sin(i * 0.25 - g * 8) * amp * Math.sin((i / 120) * Math.PI)}`;
          }).join(' ');
          return <path d={d} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.8} />;
        })()}
      </Svg>
      {melt ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', fontFamily: ITAL, fontSize: 300, color: C.chalk}}>
            {word.split('').map((ch, i) => {
              const d = Math.max(0, t - 0.15 - i * 0.04);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    transform: `translate(${(random(`mx${word}${i}`) - 0.5) * d * 500}px, ${-d * 260}px) scale(${1 - Math.min(0.9, d * 1.4)})`,
                    opacity: 1 - Math.min(1, d * 1.6),
                    filter: d > 0 ? `blur(${d * 14}px)` : undefined,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : (
        <BigWord g={g} />
      )}
      <Label g={g} t0={tSap + 0.1} x={1400} y={900} text="sapore: 0%" color={C.red} />
      <Fig n={7} title="parole" />
    </>
  );
};

/** H. "Abbiamo sempre un problema come un fottuto Range Rover": la spia */
const SH: React.FC<SP> = ({g}) => {
  const tPr = at('problema', 7);
  const tRR = at('range', 7);
  const blink = g >= tPr - 0.02 ? (Math.floor((g - tPr) * 6) % 2 ? 0.35 : 1) : 0;
  const cur = curWord(g);
  const glitch = cur && cur.text === 'problema' && g - cur.start < 0.35;
  const rr = g >= tRR - 0.02;
  return (
    <>
      <Svg>
        <g opacity={blink}>
          <Draw g={g} t0={tPr} d="M960,230 L1130,520 L790,520 Z" color={C.red} w={10} dur={0.15} />
          <Draw g={g} t0={tPr + 0.05} d="M960,320 L960,430 M960,470 L960,478" color={C.red} w={12} dur={0.1} />
        </g>
        {rr && <Draw g={g} t0={tRR} d="M420,900 L1500,900" color={C.chalk} w={3} dur={0.3} />}
      </Svg>
      {rr ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: 300}}>
          <div style={{fontFamily: MONO, fontSize: 120, letterSpacing: `${0.6 - expoOut(prog(g, tRR, tRR + 0.4)) * 0.3}em`, color: C.chalk}}>
            {g >= at('rover', 7) - 0.02 ? 'RANGE ROVER' : 'RANGE'}
          </div>
        </AbsoluteFill>
      ) : glitch ? (
        <AbsoluteFill>
          {[0, 1, 2, 3, 4].map((k) => (
            <AbsoluteFill key={k} style={{clipPath: `inset(${k * 20}% 0 ${80 - k * 20}% 0)`, transform: `translateX(${(random(`gl${Math.floor(g * 30)}${k}`) - 0.5) * 80}px)`}}>
              <BigWord g={g} y={150} color={() => (k % 2 ? C.red : C.chalk)} />
            </AbsoluteFill>
          ))}
        </AbsoluteFill>
      ) : (
        <BigWord g={g} y={g >= tPr ? 150 : 0} color={(w) => (w.text === 'problema' ? C.red : C.chalk)} />
      )}
      <Label g={g} t0={tPr + 0.1} x={1200} y={300} text="errore motore — ricorrente" color={C.red} lx={1130} ly={420} />
      <Fig n={8} title="problema" color={C.red} />
    </>
  );
};

/** I. "Non ti canto una canzone ma sono tutte in tuo nome": la tracklist */
const SI: React.FC<SP> = ({g}) => {
  const tTut = at('tutte', 8);
  const tIn = at('in', 8);
  const rows = 8;
  const fin = g >= tIn - 0.02;
  return (
    <>
      <div style={{position: 'absolute', left: 170, top: 230, display: 'flex', flexDirection: 'column', gap: 12, opacity: fin ? 0.35 : 1}}>
        {Array.from({length: rows}, (_, i) => {
          const t0 = 21.2 + i * 0.16;
          const p = expoOut(prog(g, t0, t0 + 0.15));
          const all = g >= tTut - 0.02;
          return (
            <div key={i} style={{fontFamily: MONO, fontSize: 32, color: all ? C.cyan : C.chalk, opacity: p, transform: `translateX(${(1 - p) * -60}px)`, whiteSpace: 'nowrap'}}>
              {String(i + 1).padStart(2, '0')} — <span style={{color: all ? C.red : C.dim}}>{all ? 'in tuo nome' : '············'}</span>
            </div>
          );
        })}
      </div>
      {fin ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', gap: 40, fontFamily: ITAL, fontSize: 260, color: C.chalk}}>
            {(['in', 'tuo', 'nome'] as const).map((w) => {
              const t0 = at(w, 8);
              const t = g - (t0 - 0.02);
              if (t < 0) return null;
              const k = Math.exp(-t * 30);
              return (
                <span key={w} style={{display: 'inline-block', transform: `scale(${1 + 0.2 * k})`, color: w === 'nome' ? C.red : C.chalk}}>
                  {w}
                </span>
              );
            })}
          </div>
          <Svg>
            <Draw g={g} t0={at('nome', 8) + 0.1} d="M560,720 C800,690 1100,760 1360,700" color={C.red} w={5} dur={0.4} />
          </Svg>
        </AbsoluteFill>
      ) : (
        <BigWord g={g} />
      )}
      <Fig n={9} title="tracklist" />
    </>
  );
};

const SCENES: [number, number, React.FC<SP>, number][] = [
  [0, 2.15, SA, 0],
  [2.15, 3.65, SB, 1],
  [3.65, 6.35, SC, 2],
  [6.35, 9.8, SD, 3],
  [9.8, 12.6, SE, 4],
  [12.6, 14.8, SF, 5],
  [14.8, 17.85, SG, 6],
  [17.85, 20.88, SH, 7],
  [20.88, DURATION + 1, SI, 8],
];

/** carta millimetrata che si muove come una camera */
const Grid: React.FC<{g: number; ox: number; oy: number; zoom: number; red: number}> = ({g, ox, oy, zoom, red}) => {
  const minor = 40 * zoom;
  const major = 200 * zoom;
  const col = red > 0.5 ? '255,75,62' : '127,214,255';
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(rgba(${col},0.13) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(${col},0.13) 1.5px, transparent 1.5px), linear-gradient(rgba(${col},0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(${col},0.05) 1px, transparent 1px)`,
        backgroundSize: `${major}px ${major}px, ${major}px ${major}px, ${minor}px ${minor}px, ${minor}px ${minor}px`,
        backgroundPosition: `${ox}px ${oy}px, ${ox}px ${oy}px, ${ox}px ${oy}px, ${ox}px ${oy}px`,
        opacity: 0.9 + Math.sin(g) * 0.05,
      }}
    />
  );
};

export const Visione: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const g = frame / FPS;
  const si = Math.max(0, SCENES.findIndex(([a, b]) => g >= a && g < b));
  const [a, , Sc, line] = SCENES[si];
  // camera: ogni scena entra con uno scatto di zoom, poi deriva piano; il beat dà un colpo
  const enter = 1 - expoOut(prog(g, a, a + 0.18));
  const bp = beatPulse(g);
  const zoom = 1 + enter * 0.25 + bp * 0.012;
  const ox = -g * 22 + si * 140;
  const oy = -g * 9 + si * 60;
  const shake = bp * 3;
  const sx = (random(`sx${frame}`) - 0.5) * shake;
  const sy = (random(`sy${frame}`) - 0.5) * shake;
  const red = si === 7 ? 1 : 0;
  const f2 = Math.floor(frame / 2);
  const fade = Math.max(1 - prog(g, 0, 0.15), prog(g, DURATION - 0.45, DURATION));
  // lampo di cambio scena
  const flash = Math.exp(-(g - a) * 25) * (si > 0 ? 0.5 : 0);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(70% 70% at 50% 50%, ${red ? '#1A0A0C' : '#0C1424'} 0%, ${C.bg} 100%)`}} />
      <Grid g={g} ox={ox} oy={oy} zoom={zoom} red={red} />
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zoom})`}}>
        <Sc g={g} />
        <Phrase g={g} line={line} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('simba/grain.png')})`,
          backgroundPosition: `${Math.floor(random(`g${f2}`) * 512)}px ${Math.floor(random(`h${f2}`) * 512)}px`,
          mixBlendMode: 'overlay',
          opacity: 0.14,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(85% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
      {flash > 0.02 && <AbsoluteFill style={{background: C.cyan, opacity: flash * 0.35, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('visione/audio.m4a')} />
    </AbsoluteFill>
  );
};
