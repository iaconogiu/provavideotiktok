import {P, Press, cl, eio, eo, mix, rnd, type Box, type W} from '../manifesti/press';
import data from './words.json';

export const LIME = '#d2cbbb', OCRA = '#b08a45', MATT = '#96503f', AQUA = '#0000ff';
export const L = data as W[][];
const q = (l: number, a = 0, b = 99) => L[l].slice(a, b) as W[];
export const T = (l: number, i = 0) => L[l][i][1];
const FAM = ['BarlowC', 'BarlowS', 'BarlowN'];

/** Vernice stradale: Barlow (nato dai cartelli autostradali) in tre larghezze vere, mai stirate. Fondo trasparente = asfalto. */
export class Vernice extends Press {
  cap = 0.7;
  begin() { const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(this.k, 0, 0, this.k, 0, 0); c.save(); }
  font(size: number, st: number) { const c = this.c as CanvasRenderingContext2D & {letterSpacing: string}; c.font = `900 ${size}px ${FAM[Math.min(2, st)]}`; c.letterSpacing = '0px'; c.textBaseline = 'alphabetic'; }
  hit(t: number, s: number, amt = 0.16) { return 1 + amt * Math.pow(1 - P(t, s, s + 0.1), 2); }
}
/** Un tratto di strada: dove sta (x,y), rotazione (gradi), inclinazione della camera, distanza, allungamento che compensa la prospettiva. */
export type Tratto = {t0: number; x: number; y: number; r: number; pitch: number; d: number; ky?: number; mv?: number; draw: (p: Vernice, t: number) => void};
const X0 = 110, X1 = 1810, Y0 = 110, Y1 = 970;
const row = (l: number, a: number, b: number, c: string, h0 = 330, h1 = 750) => (p: Vernice, t: number) => { p.c.fillStyle = LIME; p.c.globalAlpha = 0.72; for (const x of [22, 1878]) p.c.fillRect(x, 300, 20, 480); p.c.globalAlpha = 1; p.say(p.block([{ws: q(l, a, b)}], 110, h0, 1810, h1), t, c); };

export const STRADA: Tratto[] = [
  // POH POH POH POH
  {t0: -1, x: 0, y: 0, r: 0, pitch: 14, d: 1, draw: (p, t) => { [[480, 300, 310], [1430, 310, 310], [480, 780, 310], [1420, 775, 370]].forEach(([x, y, h], i) => { if (t >= T(0, i)) p.word('POH', x, y, h * p.hit(t, T(0, i), 0.3), {st: 2, r: (rnd(i + 2) - 0.5) * 0.16, c: i === 3 ? MATT : LIME}); }); }},
  // SE SERVIRANNO ARMI
  {t0: T(1) - 0.2, x: 2300, y: 300, r: -12, pitch: 24, d: 1, draw: (p, t) => p.say(p.block([{ws: q(1, 0, 2)}, {ws: q(1, 2, 3), k: 1.9}], X0, Y0, X1, Y1), t, (b) => (b.row ? MATT : LIME))},
  // GLI CRESCONO SOTTO CASA — la parola cresce
  {t0: T(1, 3) - 0.16, x: 2750, y: -1250, r: -6, pitch: 24, d: 1, draw: (p, t) => {
    const s = T(1, 4); p.say(p.block([{ws: q(1, 3, 4)}], 110, 120, 700, 300), t, LIME); const f = p.fit('CRESCONO', 1700, 420), g = mix(0.45, 1, eo(P(t, s, s + 0.55))), h = f.h * g; if (t > s) p.word('CRESCONO', 110 + (p.ratio('CRESCONO', f.st) * h) / 2, 700 - h / 2, h, {st: f.st, c: OCRA});
    p.say(p.block([{ws: q(1, 5)}], X0, 740, X1, 985), t, LIME); }},
  // HA INIZIATO A DAR GRAMMI
  {t0: T(2) - 0.22, x: 5000, y: -1700, r: 16, pitch: 24, d: 1, draw: (p, t) => p.say(p.block([{ws: q(2, 0, 2)}, {ws: q(2, 2, 4), k: 0.8}, {ws: q(2, 4, 5), k: 1.5}], X0, Y0, X1, Y1), t, (b) => (b.row === 2 ? OCRA : LIME))},
  // PER DAR FIORI A UNA P******
  {t0: T(2, 5) - 0.14, x: 4600, y: -250, r: 9, pitch: 24, d: 1, draw: (p, t) => p.say(p.block([{ws: q(2, 5, 8), k: 1.2}, {ws: q(2, 8, 10), k: 0.8}, {ws: q(2, 10), k: 1.1}], X0, Y0, X1, Y1), t, (b) => (b.row === 2 ? MATT : LIME))},
  // IMPARI DAGLI SBAGLI
  {t0: T(3) - 0.22, x: 6900, y: 500, r: -20, pitch: 26, d: 1, draw: (p, t) => p.say(p.block([{ws: q(3, 0, 2)}, {ws: q(3, 2, 3), k: 1.6}], X0, Y0, X1, Y1), t, (b) => (b.row ? OCRA : LIME))},
  // E SEI UNA PERSONA SBAGLIATA — verniciata male: una lettera storta
  {t0: T(3, 3) - 0.16, x: 7500, y: -950, r: -14, pitch: 24, d: 1, draw: (p, t) => {
    p.say(p.block([{ws: q(3, 3, 6), k: 0.8}, {ws: q(3, 6, 7), k: 1.2}], X0, 105, X1, 590), t, LIME);
    const s = T(3, 7), f = p.fit('SBAGLIATA', 1640, 330), w = [...'SBAGLIATA'].map((l) => p.ratio(l, f.st) * f.h), tot = w.reduce((a, b) => a + b); if (t < s) return; let x = 960 - tot / 2; const k = eo(P(t, s + 0.12, s + 0.34));
    [...'SBAGLIATA'].forEach((l, i) => { p.word(l, x + w[i] / 2, 810 + (i === 3 ? 34 * k : 0), f.h * p.hit(t, s), {st: f.st, c: MATT, r: i === 3 ? 0.42 * k : 0}); x += w[i]; }); }},
  // QUANDO ERO SOLO IO — piccolo, in mezzo a tanto asfalto
  {t0: T(4) - 0.22, x: 8900, y: -1500, r: 8, pitch: 20, d: 1.12, draw: (p, t) => { p.say(p.block([{ws: q(4, 0, 2)}, {ws: q(4, 2, 4), k: 1.5}], 430, 250, 1490, 830), t, (b) => (b.row ? OCRA : LIME)); }},
  // LA MIA PERSONA MI È BASTATA (22)
  {t0: T(4, 4) - 0.14, x: 9250, y: -2700, r: 3, pitch: 24, d: 1, draw: (p, t) => { p.say(p.block([{ws: q(4, 4, 7)}, {ws: q(4, 7, 9), k: 0.8}, {ws: q(4, 9, 10), k: 1.4}], X0, Y0, X1, Y1, 78), t, LIME); const s = T(4, 10); if (t > s) { const u = eo(P(t, s, s + 0.2)); p.word('(22)', 1560, 490, 190 * mix(0.8, 1, u) * p.hit(t, s), {st: 1, c: OCRA, r: -0.06}); } }},
  // LO GIURAMMO / IN STRADA / CHE NON SAREMMO / MORTI / PER STRADA — scritte grandi lungo la corsia
  {t0: T(5) - 0.3, x: 11600, y: -2400, r: 0, pitch: 50, d: 0.93, ky: 1.5, draw: row(5, 0, 2, LIME)},
  {t0: T(5, 2) - 0.12, x: 11600, y: -1420, r: 0, pitch: 50, d: 0.93, ky: 1.5, draw: row(5, 2, 4, OCRA)},
  {t0: T(5, 4) - 0.16, x: 11600, y: -440, r: 0, pitch: 50, d: 0.93, ky: 1.5, draw: row(5, 4, 7, LIME)},
  {t0: T(5, 7) - 0.14, x: 11600, y: 560, r: 0, pitch: 50, d: 0.93, ky: 1.5, draw: row(5, 7, 8, MATT, 290, 790)},
  {t0: T(5, 8) - 0.14, x: 11600, y: 1560, r: 0, pitch: 50, d: 0.93, ky: 1.5, draw: row(5, 8, 10, LIME)},
  // PURE ADESSO CHE TU NON CI SEI PIÙ — TU si consuma
  {t0: T(6) - 0.24, x: 13700, y: 2500, r: -10, pitch: 24, d: 1, draw: (p, t) => tu(p, t, 6, false)},
  // SARÀ UN … (e le parole sorgono dall'orizzonte)
  {t0: T(7) - 0.25, x: 14000, y: 4600, r: 0, pitch: 60, d: 1.1, ky: 1.7, draw: row(7, 0, 2, LIME, 380, 700)},
  // NOI LO GIURAMMO … di nuovo, più veloce
  {t0: T(8) - 0.28, x: 14000, y: 7400, r: 0, pitch: 52, d: 0.92, ky: 1.55, draw: row(8, 0, 3, LIME)},
  {t0: T(8, 3) - 0.14, x: 14160, y: 8400, r: -14, pitch: 52, d: 0.92, ky: 1.55, draw: row(8, 3, 5, OCRA)},
  {t0: T(8, 5) - 0.16, x: 14560, y: 9340, r: -28, pitch: 52, d: 0.92, ky: 1.55, draw: row(8, 5, 8, LIME)},
  {t0: T(8, 8) - 0.14, x: 15080, y: 10200, r: -14, pitch: 52, d: 0.92, ky: 1.55, draw: row(8, 8, 9, MATT, 290, 790)},
  {t0: T(8, 9) - 0.14, x: 15260, y: 11220, r: 0, pitch: 52, d: 0.92, ky: 1.55, draw: row(8, 9, 11, LIME)},
  // PURE ADESSO CHE TU NON CI SEI PIÙ — TU è una pozzanghera che riflette il cielo
  {t0: T(9) - 0.24, x: 15260, y: 12700, r: 8, pitch: 34, d: 1, ky: 1.1, draw: (p, t) => tu(p, t, 9, true)},
  {t0: T(10) - 0.25, x: 15400, y: 14900, r: 0, pitch: 60, d: 1.1, ky: 1.7, draw: row(10, 0, 2, LIME, 380, 700)},
  // firma
  {t0: 38.2, x: 15400, y: 16700, r: 0, pitch: 56, d: 1.05, ky: 1.6, draw: (p, t) => { if (t > 38.42) p.word('22SIMBA', 960, 540, 300 * p.hit(t, 38.42), {st: 2, c: LIME}); }},
];
function tu(p: Vernice, t: number, l: number, acqua: boolean) {
  const bs = p.block([{ws: q(l, 0, 3)}, {ws: [['TU', T(l, 3)]], k: 2.3}, {ws: q(l, 4), k: 1}], X0, 90, X1, 990, 84), via = acqua ? 1 : mix(1, 0.34, eio(P(t, T(l, 4), T(l, 7) + 0.35)));
  p.say(bs, t, (b: Box) => (b.row === 1 ? (acqua ? AQUA : OCRA) : LIME), (b) => (b.row === 1 ? {al: via} : {}));
}

/** parole nel cielo: BEAUTIFUL DAY al posto del sole. Ritorna quanto è sorta la scritta. */
export const CIELI = [
  {a: T(7, 2), b: T(8) - 0.2, w: [[T(7, 2), T(7, 3)], [T(7, 4), T(7, 5)]], i: 15},
  {a: T(10, 2), b: T(11) - 0.12, w: [[T(10, 2), T(10, 3)], [T(10, 4), T(10, 5)]], i: 22},
  {a: T(11), b: 38.35, w: [[T(11), T(11, 1)]], i: 22},
];
export function cielo(p: Vernice, t: number) {
  p.begin(); const k = CIELI.find((c) => t >= c.a && t < c.b + 0.4); if (!k) { p.end(); return 0; }
  const n = k.w.length > 1 && t >= k.w[1][0] - 0.06 ? 1 : 0, [s0, s1] = k.w[n], out = eio(P(t, k.b - 0.05, k.b + 0.3)), old = k === CIELI[2];
  const a = p.fit('BEAUTIFUL', old ? 1740 : 1660, 330), b = p.fit('DAY', 1500, 265), col = k === CIELI[0] ? '#eadfc9' : k === CIELI[1] ? '#5d3f38' : '#33444e';
  const up = (s: number) => (1 - eo(P(t, s - 0.05, s + 0.3))) * 760 + out * 900;
  if (t > s0 - 0.05) p.word('BEAUTIFUL', 960, 300 + a.h / 2 + up(s0), a.h * (1 + 0.02 * P(t, s0, k.b)), {st: a.st, c: col});
  if (t > s1 - 0.05) p.word('DAY', 960, 300 + a.h + 55 + b.h * 0.5 + up(s1), b.h * (1 + 0.02 * P(t, s1, k.b)), {st: b.st, c: col});
  p.end(); return 1;
}
export {cl, eio, eo, mix, P};
