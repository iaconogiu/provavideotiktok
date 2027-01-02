import {P, Press, cl, eio, eo, mix, rnd, type Box, type W} from '../manifesti/press';
import data from './words.json';
export {P, cl, eio, eo, mix, rnd};
/** Vetro appannato: il foglio misura 2112x1188 (lo schermo ne inquadra 1920x1080). Canale R = pulito, G = acqua, B = vapore a forma di lettera. */
export const GW = 2112, GH = 1188;
const L = data as [string, number][][];
export const T = (l: number, i = 0) => L[l][i][1];
type R = {ws: W[]; k?: number};
const q = (l: number, a: number, b: number, k = 1): R => ({ws: L[l].slice(a, b) as W[], k});
/** m 0: lettere aperte nel vapore; m 1: vetro pulito, lettere di fiato. col = [fondo, secondo fondo, macchia calda, vapore] */
export type Scena = {m: 0 | 1; col: [string, string, string, string]; rows: R[]; box?: [number, number, number, number]};
type C = Scena['col'];
const MARE: C = ['#16343c', '#1f4c50', '#a98a55', '#c3cfca'], NOTTE: C = ['#1b2236', '#2c3550', '#9a6653', '#c4c6d0'], MATTONE: C = ['#4a211c', '#6b3328', '#b08a50', '#dcc9b8'], BOSCO: C = ['#1f3326', '#3a5138', '#b29a5a', '#cdd3bf'], VINO: C = ['#371c2c', '#54304a', '#a9705a', '#d3c3c8'], OCRA: C = ['#4d3512', '#6d4d1e', '#8f4a35', '#e0d2b0'], FUMO: C = ['#20262a', '#39434a', '#8b7a5c', '#cfcfc8'];
const s = (m: 0 | 1, col: C, ...rows: R[]): Scena => ({m, col, rows});
export const SCENE: Scena[] = [
  s(0, MARE, q(0, 0, 1), q(0, 1, 3)),
  s(1, MATTONE, q(0, 3, 5, 0.7), q(0, 5, 6, 1.3)),
  s(0, OCRA, q(1, 0, 2), q(1, 2, 3, 1.2)),
  s(1, NOTTE, q(1, 3, 4, 0.7), q(1, 4, 5)),
  s(0, BOSCO, q(2, 0, 3), q(2, 3, 5)),
  s(1, VINO, q(2, 5, 6, 0.6), q(2, 6, 7, 1.3)),
  s(0, FUMO, q(3, 0, 2), q(3, 2, 4)),
  s(1, MARE, q(3, 4, 5)),
  s(0, MATTONE, q(4, 0, 3, 0.8), q(4, 3, 4, 1.3)),
  s(0, NOTTE, q(4, 4, 5, 0.7), q(4, 5, 6)),
  s(1, BOSCO, q(5, 0, 3, 0.8), q(5, 3, 4, 1.2)),
  s(0, VINO, q(5, 4, 6), q(5, 6, 7, 1.2)),
  s(1, NOTTE, q(6, 0, 2), q(6, 2, 3, 1.1)),
  s(0, MARE, q(6, 3, 5), q(6, 5, 6, 1.3)),
  s(0, MATTONE, q(7, 0, 1), q(7, 1, 2, 1.3)),
  s(1, FUMO, q(7, 2, 4), q(7, 4, 6)),
  s(0, OCRA, q(8, 0, 2), q(8, 2, 4)),
  s(1, MARE, q(8, 4, 5, 0.7), q(8, 5, 6, 1.3)),
  s(0, NOTTE, q(9, 0, 1), q(9, 1, 2, 1.1)),
  s(0, BOSCO, q(9, 2, 4), q(9, 4, 6), q(9, 6, 8)),
  s(1, VINO, q(10, 0, 2), q(10, 2, 4)),
  s(0, FUMO, q(10, 4, 6, 0.8), q(10, 6, 7)),
  s(1, MATTONE, q(11, 0, 1, 1.1), q(11, 1, 3)),
  s(0, MARE, q(11, 3, 4), q(11, 4, 5)),
  s(0, OCRA, q(12, 0, 3), q(12, 3, 4)),
  s(1, NOTTE, q(12, 4, 6)),
  s(0, VINO, q(12, 6, 8), q(12, 8, 9)),
  s(0, BOSCO, q(13, 0, 2), q(13, 2, 3)),
  s(1, MARE, q(13, 3, 5), q(13, 5, 6)),
  s(0, NOTTE, q(14, 0, 3), q(14, 3, 4)),
  s(1, MATTONE, q(14, 4, 5)),
  s(0, FUMO, q(15, 0, 1, 1.1), q(15, 1, 3)),
  s(0, BOSCO, q(15, 3, 5, 0.8), q(15, 5, 6, 1.1)),
  s(1, OCRA, q(15, 6, 7, 0.7), q(15, 7, 8, 1.3)),
  s(0, MARE, q(16, 0, 2)),
  {m: 0, col: NOTTE, rows: [{ws: [['22SIMBA', 29.05]]}], box: [650, 400, 1462, 788]},
];
type Goccia = {x: number; y: number; t: number; l: number; r: number; p: number; v: number};
export type Pag = {s: Scena; t0: number; bs: Box[]; g: Goccia[]; cx: number; cy: number};

export class Vetro extends Press {
  cap = 0.735;
  font(size: number, _st: number) { const c = this.c as CanvasRenderingContext2D & {letterSpacing: string}; c.font = `900 ${size}px MPlus`; c.letterSpacing = size * 0.012 + 'px'; c.textBaseline = 'alphabetic'; }
  pag(s: Scena, k: number): Pag {
    const [x0, y0, x1, y1] = s.box ?? [236, 196, 1876, 1000], bs = this.block(s.rows, x0, y0, x1, y1, 92), g: Goccia[] = [];
    bs.forEach((b, i) => { const n = b.h > 300 ? 3 : b.w.length > 4 ? 2 : 1; for (let j = 0; j < n; j++) { const a = k * 71 + i * 13 + j * 5; g.push({x: b.x + b.bw * (((j + 0.25 + 0.5 * rnd(a)) / n) - 0.5) * 0.92, y: b.y + b.h * (0.36 + 0.1 * rnd(a + 1)), t: b.t + 0.05 + 0.3 * rnd(a + 2), l: 150 + 420 * rnd(a + 3), r: 6 + 5.5 * rnd(a + 4), p: rnd(a + 5) * 6.3, v: 0.9 + 1.1 * rnd(a + 6)}); } });
    return {s, t0: k ? bs[0].t - 0.06 : -1, bs, g, cx: bs[0].x, cy: bs[0].y};
  }
  dipingi(p: Pag, t: number) {
    const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, this.cv.width, this.cv.height); const k = this.cv.width / GW; c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = 'lighter';
    for (const b of p.bs) { const a = b.t - 0.045; if (t < a) continue;
      if (p.s.m) this.word(b.w, b.x, b.y, b.h, {c: '#0000ff', al: P(t, a, a + 0.05), s: 1 + 0.09 * Math.pow(1 - P(t, a, a + 0.14), 2)});
      else { const u = P(t, a, a + 0.075), x = b.x - b.bw / 2 - 30, w = (b.bw + 60) * u; c.save(); if (u < 1) { c.beginPath(); c.rect(x, b.y - b.h * 1.2, w, b.h * 2.2); c.ellipse(x + w, b.y, b.h * 0.25, b.h * 0.8, 0, 0, 7); c.clip(); } this.word(b.w, b.x, b.y, b.h, {c: '#ff0000', s: 1 + 0.035 * Math.pow(1 - P(t, a, a + 0.16), 2)}); c.restore(); }
    }
    // gocce che colano: vanno a scatti e lasciano una riga pulita
    for (const d of p.g) { const e = (t - d.t) * d.v; if (e <= 0) continue; const z = e + 0.16 * Math.sin(e * 7 + d.p) + 0.16 * Math.sin(-d.p), y = d.y + d.l * (1 - Math.exp(-Math.max(0, z) * 1.15)), X = (v: number) => d.x + 5 * Math.sin(v / 62 + d.p) + 2.5 * Math.sin(v / 21 + d.p * 2) - 5 * Math.sin(d.y / 62 + d.p), gr = P(e, 0, 0.12);
      c.strokeStyle = '#d00000'; c.lineCap = 'round'; c.lineWidth = d.r * 1.15 * gr; c.beginPath(); c.moveTo(X(d.y), d.y); for (let v = d.y; v < y; v += 9) c.lineTo(X(v), v); c.lineTo(X(y), y); c.stroke();
      const r = d.r * 1.55 * gr; c.save(); c.translate(X(y), y); c.scale(1, 1.28); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); for (let i = 0; i <= 8; i++) { const q = i / 8; g.addColorStop(q, `rgba(255,255,0,${Math.sqrt(1 - q * q)})`); } c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = '#ff0000'; c.fill(); c.restore(); }
    c.globalCompositeOperation = 'source-over';
  }
}
