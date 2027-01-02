import {Press, cl, eo, mix, P, rnd} from '../manifesti/press';
import data from './words.json';
export {cl, eo, mix, P, rnd};
/** Cartellone a lamelle girevoli: griglia di prismi triangolari da 48x90, con margine fuori schermo */
export const CW = 48, CH = 90, NX = 48, NY = 16, MX = 4, MY = 2, BW = NX * CW, BH = NY * CH;
const SAND = '#d8ccb4', INK = '#24292d', MUST = '#b78f42', TEAL = '#3d6064', BRICK = '#96503f', ROSE = '#c39a86', OLIVE = '#6f7454', SKY = '#93a5a6', NAVY = '#2f3b49';
export const SPIN = [MUST, BRICK, TEAL, SAND];
type D = [string, number][][]; const L = data as D;
export const T = (l: number, i = 0) => L[l][i][1];
type R = {l: number; a: number; b: number; n: number; c?: string; bg?: string; last?: [string, string]; g?: number; ws?: [string, number][]};
/** scena = una schermata; ax 0 lamelle verticali, 1 orizzontali; w = verso dell'onda; spin = [parola, mezzi giri] */
type S = {rows: R[]; bg: string; c: string; ax: number; dir: number; spin?: number; t0?: number};
const r = (l: number, a: number, b: number, n: number, o: Partial<R> = {}): R => ({l, a, b, n, ...o});
const III: [string, number][] = Array.from({length: 13}, (_, i) => ['I', 5.5 + i * 0.1]);
export const SCENE: S[] = [
  {bg: SAND, c: INK, ax: 0, dir: 1, rows: [r(0, 0, 3, 3), r(0, 3, 4, 4, {c: BRICK}), r(0, 4, 6, 3)]},
  {bg: TEAL, c: SAND, ax: 1, dir: 1, rows: [r(1, 0, 2, 3), r(1, 2, 3, 4, {c: '#d3ab5c'}), r(1, 3, 4, 4, {c: '#d3ab5c'})]},
  {bg: MUST, c: INK, ax: 0, dir: -1, rows: [r(2, 0, 1, 4), r(2, 1, 3, 3), r(2, 3, 6, 3, {c: SAND, bg: BRICK})]},
  {bg: INK, c: SAND, ax: 0, dir: 1, rows: [r(3, 0, 2, 3), r(3, 2, 3, 4, {c: MUST}), r(3, 0, 0, 4, {c: MUST, ws: III, g: 0.34})]},
  {bg: SKY, c: INK, ax: 1, dir: -1, rows: [r(4, 0, 2, 3), r(4, 2, 4, 4, {c: SAND, bg: NAVY}), r(4, 4, 6, 3)]},
  {bg: BRICK, c: SAND, ax: 0, dir: -1, rows: [r(5, 0, 2, 4), r(5, 2, 3, 5, {c: INK})]},
  {bg: SAND, c: INK, ax: 1, dir: 1, rows: [r(6, 0, 3, 2), r(6, 3, 4, 4, {c: SAND, bg: INK}), r(6, 4, 5, 3), r(6, 5, 7, 3, {c: BRICK})]},
  {bg: OLIVE, c: SAND, ax: 0, dir: 1, rows: [r(7, 0, 3, 3), r(7, 3, 4, 4, {c: INK}), r(7, 4, 5, 4)]},
  {bg: NAVY, c: SAND, ax: 0, dir: -1, rows: [r(8, 0, 3, 3), r(8, 3, 5, 4)]},
  {bg: MUST, c: INK, ax: 0, dir: 1, spin: 4, rows: [r(8, 5, 6, 3), r(8, 6, 7, 7, {bg: MUST})]},
  {bg: INK, c: SAND, ax: 0, dir: 1, rows: [r(9, 0, 3, 4), r(9, 3, 5, 4)]},
  {bg: SAND, c: INK, ax: 0, dir: -1, spin: 4, rows: [r(9, 5, 6, 3), r(9, 6, 7, 7, {bg: SAND})]},
  {bg: SAND, c: INK, ax: 1, dir: -1, rows: [r(10, 0, 3, 3), r(10, 3, 5, 4, {c: BRICK}), r(10, 5, 7, 4)]},
  {bg: SKY, c: INK, ax: 1, dir: 1, rows: [r(11, 0, 2, 3), r(11, 2, 4, 3), r(11, 4, 5, 4, {c: SAND, bg: NAVY})]},
  {bg: MUST, c: INK, ax: 0, dir: 1, rows: [r(12, 0, 2, 3), r(12, 2, 3, 4, {c: SAND}), r(12, 3, 6, 3)]},
  {bg: ROSE, c: INK, ax: 1, dir: 1, rows: [r(13, 0, 2, 3), r(13, 2, 4, 3), r(13, 4, 5, 4, {c: SAND, bg: BRICK})]},
  {bg: INK, c: SAND, ax: 0, dir: -1, rows: [r(14, 0, 1, 3), r(14, 1, 3, 3), r(14, 3, 5, 4, {c: MUST})]},
  {bg: TEAL, c: SAND, ax: 0, dir: 1, rows: [r(15, 0, 3, 4), r(15, 3, 5, 5, {c: INK, bg: MUST})]},
  {bg: SAND, c: INK, ax: 1, dir: -1, rows: [r(16, 0, 2, 3), r(16, 2, 4, 3), r(16, 4, 6, 4, {c: SAND, bg: OLIVE})]},
  {bg: NAVY, c: SAND, ax: 0, dir: 1, rows: [r(17, 0, 3, 4), r(17, 3, 5, 4)]},
  {bg: MUST, c: INK, ax: 1, dir: -1, spin: 1, rows: [r(17, 5, 6, 3), r(17, 6, 7, 7, {bg: MUST})]},
  {bg: SKY, c: INK, ax: 1, dir: 1, rows: [r(18, 0, 2, 3), r(18, 2, 4, 4, {c: BRICK}), r(18, 4, 6, 4)]},
  {bg: BRICK, c: SAND, ax: 0, dir: -1, rows: [r(19, 0, 2, 3), r(19, 2, 5, 3), r(19, 5, 7, 4, {c: INK, bg: SAND})]},
  {bg: MUST, c: INK, ax: 0, dir: 1, rows: [r(20, 0, 1, 7)]},
  {bg: BRICK, c: SAND, ax: 1, dir: 1, rows: [r(20, 1, 2, 3), r(20, 2, 3, 7, {bg: BRICK})]},
  {bg: INK, c: SAND, ax: 0, dir: -1, rows: [r(20, 3, 5, 4), r(20, 5, 6, 5, {c: MUST})]},
  {bg: TEAL, c: SAND, ax: 1, dir: -1, rows: [r(21, 0, 1, 5), r(21, 1, 2, 5, {c: '#d3ab5c'})]},
  {bg: SAND, c: INK, ax: 0, dir: -1, rows: [r(22, 0, 1, 7)]},
  {bg: NAVY, c: SAND, ax: 1, dir: 1, rows: [r(22, 1, 2, 3), r(22, 2, 3, 7, {bg: NAVY})]},
  {bg: INK, c: SAND, ax: 1, dir: 1, rows: [r(23, 0, 3, 3), r(23, 3, 5, 4), r(23, 5, 6, 4, {c: BRICK})]},
  {bg: SAND, c: INK, ax: 0, dir: 1, rows: [r(24, 0, 3, 3), r(24, 3, 4, 4, {c: BRICK}), r(24, 4, 5, 4)]},
  {bg: INK, c: SAND, ax: 0, dir: 1, spin: 3, rows: [r(0, 0, 0, 5, {ws: [['22SIMBA', 41.2]]})]},
];
export type Wd = {w: string; t: number; x: number; y: number; h: number; st: number; c: string; i0: number; i1: number; j0: number; j1: number; spin: number};
export type Page = {bg: string; c: string; ax: number; dir: number; t0: number; ws: Wd[]; bars: {j0: number; j1: number; bg: string; t: number}[]; cell: Int16Array};

export class Carta extends Press {
  cap = 0.729;
  font(size: number, st: number) { const c = this.c as CanvasRenderingContext2D & {letterSpacing: string}; c.font = `900 ${size}px Mona`; c.fontStretch = (['condensed', 'condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded'] as const)[st] as 'normal'; c.letterSpacing = -size * 0.015 + 'px'; c.textBaseline = 'alphabetic'; }
  /** impagina: ogni riga occupa n file di lamelle; il carattere sceglie la larghezza, non si stira */
  page(s: S, k: number): Page {
    const tot = s.rows.reduce((a, q) => a + q.n, 0), ws: Wd[] = [], bars: Page['bars'] = []; let j = MY + Math.round((12 - tot) / 2); const cell = new Int16Array(NX * NY).fill(-1);
    s.rows.forEach((q, ri) => {
      const w = q.ws ?? L[q.l].slice(q.a, q.b), g = q.g ?? 0.42, wd = (st: number) => w.reduce((a, [x]) => a + this.ratio(x, st), 0) + g * (w.length - 1), acc = w.some(([x]) => /[ÀÒÈ]/.test(x));
      let b = {h: 0, st: 2}; for (let st = 2; st < 7; st++) { const h = Math.min(q.n * CH * (acc ? 0.66 : 0.74), 1610 / wd(st)); if (h >= b.h - 1) b = {h, st}; }
      const {h, st} = b, W = wd(st) * h; let x = BW / 2 - W / 2; const y = (j + q.n / 2) * CH + (acc ? q.n * CH * 0.07 : 0), base = ws.length;
      w.forEach(([t, tm], i) => { const a = this.ratio(t, st) * h; ws.push({w: t, t: tm, x: x + a / 2, y, h, st, c: q.c ?? s.c, i0: 0, i1: 0, j0: j, j1: j + q.n, spin: s.spin && ri === s.rows.length - 1 && i === w.length - 1 ? s.spin : 1}); x += a + g * h; });
      for (let c = 0; c < NX; c++) { const cx = (c + 0.5) * CW; let n = base; for (let i = base; i < ws.length; i++) { const u = ws[i], pv = ws[i - 1]; if (i === base || cx > (pv.x + (this.ratio(pv.w, st) * h) / 2 + u.x - (this.ratio(u.w, st) * h) / 2) / 2) n = i; }
        const u = ws[n], hw = (this.ratio(u.w, st) * h) / 2 + CW * 0.6; if (q.bg || Math.abs(cx - u.x) < hw) for (let jj = j; jj < j + q.n; jj++) cell[jj * NX + c] = n; }
      if (q.bg) bars.push({j0: j, j1: j + q.n, bg: q.bg, t: w[0][1]}); j += q.n;
    });
    return {bg: s.bg, c: s.c, ax: s.ax, dir: s.dir, t0: k ? ws[0].t - (ws[0].spin > 1 ? 0.19 : 0.075) : -1, ws, bars, cell};
  }
  paint(p: Page) { const c = this.c; c.setTransform(this.cv.width / BW, 0, 0, this.cv.height / BH, 0, 0); c.fillStyle = p.bg; c.fillRect(0, 0, BW, BH); for (const b of p.bars) { c.fillStyle = b.bg; c.fillRect(0, b.j0 * CH, BW, (b.j1 - b.j0) * CH); } for (const w of p.ws) this.word(w.w, w.x, w.y, w.h, {st: w.st, c: w.c}); }
}
